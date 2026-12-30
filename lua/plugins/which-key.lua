-- ==========================================================================
-- WHICH-KEY
-- ==========================================================================

local ok, wk = pcall(require, "which-key")
if not ok then
	return
end

wk.setup({
	preset = "modern",
	delay = 300,
})

wk.add({
	{ "<leader>c", group = "AI assistants" },
	{ "<leader>m", group = "Markdown" },
	{ "<leader>f", group = "Find (Telescope)" },
	{ "<leader>i", group = "IoT (ESPHome)" },
	{ "<leader>l", group = "Shopify checks / Git / Live Server" },
	{ "<leader>t", group = "Terminal" },
	{ "<leader>u", group = "UI Toggles" },
	{ "<leader>w", group = "Windows" },
})

vim.keymap.set("n", "<leader>k", function()
	wk.show({ global = true })
end, { desc = "Show all keymaps (which-key)" })
