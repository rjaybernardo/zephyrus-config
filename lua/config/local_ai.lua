-- Shared helper for local CodeCompanion adapters and VectorCode.
local M = {}
local python = vim.fn.expand("~/.local/share/uv/tools/vectorcode/bin/python")
local helper = vim.fn.stdpath("config") .. "/ai/rag.py"

local function read(path)
	local file = io.open(path, "r")
	if not file then return nil end
	local value = file:read("*l")
	file:close()
	return value
end

function M.keep_alive(base)
	for _, dir in ipairs(vim.fn.glob((base or "/sys/class/power_supply") .. "/*", false, true)) do
		if read(dir .. "/type") == "Mains" and read(dir .. "/online") == "1" then
			return "10m"
		end
	end
	return "2m"
end

function M.parameters(_, params)
	return vim.tbl_extend("keep", params, { keep_alive = M.keep_alive() })
end

local function local_model(adapter)
    if not (adapter and adapter.schema and adapter.schema.model) then return false end
    if adapter.url == "http://127.0.0.1:8081/v1/chat/completions" then
        return adapter.schema.model.default == "qwen4-35b"
    end
    local host = vim.env.OLLAMA_HOST or "http://localhost:11434"
    host = host:gsub("^http://", ""):gsub("/$", "")
    if host ~= "localhost:11434" and host ~= "127.0.0.1:11434" then return false end
    local url = adapter.url or ""
    if url ~= "${url}/api/chat" and url ~= "http://127.0.0.1:11434/api/chat"
        and url ~= "http://localhost:11434/api/chat" then return false end
    local model = adapter.schema.model.default
    if model ~= "qwen3.5-agent" and model ~= "qwen3.5-automation" then return false end
    return true
end

function M.auto_enabled(adapter)
    return vim.g.local_ai_auto_rag ~= false and vim.g.local_ai_memory ~= false
        and vim.env.LOCAL_AI_NO_MEMORY ~= "1" and vim.env.LOCAL_AI_AUTO_RAG ~= "0"
        and adapter.type == "http" and local_model(adapter)
end

-- Only the local HTTP request receives automatic excerpts. Leave the chat history alone.
function M.messages(adapter, messages)
    local backend = adapter.schema.model.default == "qwen4-35b" and "openai_compatible" or "ollama"
    local body = require("codecompanion.adapters.http." .. backend).handlers.form_messages(adapter, vim.deepcopy(messages))
    if vim.env.LOCAL_AI_NO_MEMORY == "1" or vim.g.local_ai_memory == false or not local_model(adapter) then
        return body
    end
    local extra = messages[#messages] and messages[#messages]._local_sources
    if extra and M.auto_enabled(adapter) then
        local last = body.messages[#body.messages]
        if last and last.role == "user" and type(last.content) == "string" then
            last.content = extra .. "\n\nUSER QUESTION\n" .. last.content
        end
    end
    -- Local memory only. Pass the most recent user query via stdin, never argv.
    -- The read-only helper adds no tool calls, history rows or private notes to the UI.
    local query = ""
    for i = #body.messages, 1, -1 do
        local msg = body.messages[i]
        if msg.role == "user" and type(msg.content) == "string" then
            query = msg.content:match("USER QUESTION\n(.*)$") or msg.content
            break
        end
    end
    local memory = vim.fn.stdpath("config") .. "/ai/brain.py"
    local ok, result = pcall(function()
        return vim.system({ "/usr/bin/python3", "-I", "-B", memory }, {
            text = true,
            stdin = vim.fn.strcharpart(query, 0, 4000),
        }):wait(500)
    end)
    if not ok or result.code ~= 0 then return body end
    local context = vim.trim(result.stdout or "")
    if context == "" then return body end
    local first = body.messages[1]
    if first and first.role == "system" and type(first.content) == "string" then
        first.content = first.content .. "\n\n" .. context
    else
        table.insert(body.messages, 1, {role = "system", content = context})
    end
    return body
end

function M.query(root, query, count)
	return { python, helper, "query", root, tostring(count), "--", query }
end

-- One batch per project after five seconds without a save.
local pending = {}
function M.setup()
	vim.api.nvim_create_autocmd("BufWritePost", {
		group = vim.api.nvim_create_augroup("LocalAIIndex", { clear = true }),
		callback = function(ev)
			if vim.g.local_ai_autoindex == false or vim.bo[ev.buf].buftype ~= "" then return end
			local path = vim.api.nvim_buf_get_name(ev.buf)
			local root = vim.fs.root(path, { ".vectorcode", ".git" })
			if not root or root == vim.env.HOME or root == "/" then return end
			if not vim.uv.fs_stat(root .. "/.vectorcode/vectorcode.include") then return end
			local relative = vim.fs.relpath(root, path)
			if not relative then return end
			local batch = pending[root] or { files = {}, rev = 0 }
			pending[root] = batch
			batch.files[relative] = true
			batch.rev = batch.rev + 1
			local rev = batch.rev
			vim.defer_fn(function()
				if batch.rev ~= rev then return end
				pending[root] = nil
				if vim.g.local_ai_autoindex == false then return end
				local cmd = { python, helper, "update", root, "0", "--" }
				vim.list_extend(cmd, vim.tbl_keys(batch.files))
				local ok, err = pcall(vim.system, cmd, { cwd = root, text = true }, vim.schedule_wrap(function(result)
					if result.code ~= 0 then
						vim.notify("Local index refresh failed: " .. vim.trim(result.stderr or ""):sub(-300), vim.log.levels.WARN)
					end
				end))
				if not ok then vim.notify(tostring(err), vim.log.levels.WARN) end
			end, 5000)
		end,
	})
end

return M
