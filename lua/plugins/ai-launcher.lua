local M = {}

local assistants = {
	{ name = "local", label = "Local Ollama (CodeCompanion, default)" },
	{ name = "llama", label = "Local Qwen4 35B (llama.cpp · CodeCompanion)" },
	{ name = "codex", label = "Codex", commands = { "codex" } },
	{ name = "claude", label = "Claude Code", commands = { "claude" } },
	{ name = "cursor", label = "Cursor", commands = { "agent", "cursor-agent" } },
}

local terminals = {}

local function executable(assistant)
	for _, command in ipairs(assistant.commands) do
		local path = vim.fn.exepath(command)
		if path ~= "" then
			return path
		end
	end
end

local function open_terminal(assistant)
	local cwd = vim.fn.getcwd()
	local key = assistant.name .. ":" .. cwd
	local session = terminals[key]

	if session and vim.api.nvim_buf_is_valid(session.bufnr) and vim.fn.jobwait({ session.job }, 0)[1] == -1 then
		local win = vim.fn.win_findbuf(session.bufnr)[1]
		if win then
			vim.api.nvim_set_current_win(win)
		else
			vim.cmd("botright split")
			vim.api.nvim_win_set_buf(0, session.bufnr)
		end
		vim.cmd.startinsert()
		return
	end

	local path = executable(assistant)
	if not path then
		vim.notify(assistant.label .. " CLI was not found on your PATH.", vim.log.levels.WARN)
		return
	end

	vim.cmd("botright new")
	local win = vim.api.nvim_get_current_win()
	local bufnr = vim.api.nvim_get_current_buf()
	local ok, job = pcall(vim.fn.jobstart, { path }, {
		cwd = cwd,
		term = true,
		on_exit = vim.schedule_wrap(function()
			if terminals[key] and terminals[key].bufnr == bufnr then
				terminals[key] = nil
			end
			if vim.api.nvim_buf_is_valid(bufnr) then
				if #vim.fn.win_findbuf(bufnr) == 0 then
					vim.api.nvim_buf_delete(bufnr, { force = true })
				else
					vim.bo[bufnr].bufhidden = "wipe"
				end
			end
		end),
	})
	if not ok or job <= 0 then
		vim.api.nvim_win_close(win, true)
		vim.api.nvim_buf_delete(bufnr, { force = true })
		local detail = ok and ("jobstart returned " .. job) or tostring(job)
		vim.notify(("Could not start %s. %s"):format(assistant.label, detail), vim.log.levels.ERROR)
		return
	end

	vim.bo[bufnr].buflisted = false
	vim.bo[bufnr].bufhidden = "hide"
	-- The agent uses Ctrl+J for multiline input. Keep it inside this terminal.
	vim.keymap.set("t", "<C-j>", "<C-j>", { buffer = bufnr, desc = "Send Ctrl+J to agent" })
	terminals[key] = { bufnr = bufnr, job = job }
	vim.cmd.startinsert()
end

function M.setup(open_local_chat)
	local function launch(assistant)
		if assistant.name == "local" or assistant.name == "llama" then
			open_local_chat(assistant.name)
		else
			open_terminal(assistant)
		end
	end

	vim.api.nvim_create_user_command("AiAssistant", function(opts)
		if opts.args == "" then
			vim.ui.select(assistants, {
				prompt = "AI assistant",
				format_item = function(assistant)
					if assistant.commands and not executable(assistant) then
						return assistant.label .. " (CLI unavailable)"
					end
					return assistant.label
				end,
			}, function(selected)
				if selected then
					launch(selected)
				end
			end)
			return
		end

		for _, assistant in ipairs(assistants) do
			if assistant.name == opts.args then
				launch(assistant)
				return
			end
		end
		vim.notify("Choose codex, local, llama, claude, or cursor.", vim.log.levels.WARN)
	end, {
		nargs = "?",
		complete = function(prefix)
			return vim.iter(assistants):map(function(assistant)
				return assistant.name
			end):filter(function(name)
				return vim.startswith(name, prefix)
			end):totable()
		end,
		desc = "Choose an AI assistant or open one by name",
	})

	vim.keymap.set("n", "<leader>cp", "<cmd>AiAssistant<cr>", { desc = "Pick an AI assistant" })
	vim.keymap.set("n", "<leader>cx", "<cmd>AiAssistant codex<cr>", { desc = "Open Codex terminal" })
end

return M
