local layout = "layout/theme.liquid"
local markers = { ".shopifyignore", ".theme-check.yml", ".theme-check.yaml", "shopify.theme.toml", layout }

local function theme_root(path)
	local marker = vim.fs.find(markers, { path = path, upward = true, type = "file" })[1]
	if marker then
		local dir = vim.fs.dirname(marker)
		return vim.endswith(marker, "/" .. layout) and vim.fs.dirname(dir) or dir
	end
end

vim.lsp.config("shopify_theme_ls", {
	root_dir = function(bufnr, on_dir)
		on_dir(theme_root(vim.api.nvim_buf_get_name(bufnr)))
	end,
})

local title = "Shopify Theme Check"
local severity_types = { error = "E", warning = "W", info = "I" }
local running = false

local function show_results(result)
	local ok, output = pcall(vim.json.decode, result.stdout or "")
	if not ok or type(output) ~= "table" or type(output.issues) ~= "table" then
		local detail = vim.trim(result.stderr or "")
		if detail == "" then
			detail = ("Unexpected Shopify CLI output (exit code %d)"):format(result.code)
		end
		vim.notify(detail, vim.log.levels.ERROR, { title = title })
		return
	end

	local items = vim.tbl_map(function(issue)
		return {
			filename = issue.filePath,
			lnum = issue.startRow,
			col = issue.startColumn,
			type = severity_types[issue.severity],
			text = ("[%s] %s"):format(issue.check, issue.message),
		}
	end, output.issues)

	vim.fn.setqflist({}, " ", { title = title, items = items })
	vim.cmd.cwindow()
	if #items == 0 then
		vim.notify("No issues found in the saved theme.", vim.log.levels.INFO, { title = title })
	end
end

vim.api.nvim_create_user_command("ShopifyThemeCheck", function()
	local path = vim.api.nvim_buf_get_name(0)
	local root = theme_root(path ~= "" and vim.bo.buftype == "" and path or vim.fn.getcwd())
	if not root then
		vim.notify("Open a Shopify theme to run Theme Check.", vim.log.levels.WARN, { title = title })
		return
	end
	if running then
		vim.notify("Theme Check is already running.", vim.log.levels.INFO, { title = title })
		return
	end

	local ok, err = pcall(vim.system, { "shopify", "theme", "check", "--json", "--no-input", "--path", root }, {
		cwd = root,
		text = true,
	}, vim.schedule_wrap(function(result)
		running = false
		show_results(result)
	end))
	if ok then
		running = true
	else
		vim.notify(tostring(err), vim.log.levels.ERROR, { title = title })
	end
end, { desc = "Check the saved Shopify theme and open issues in quickfix" })

vim.keymap.set("n", "<leader>lc", "<cmd>ShopifyThemeCheck<cr>", { desc = "Run Shopify Theme Check" })
