local shopify_theme_json_dirs = {
	config = true,
	locales = true,
	sections = true,
	templates = true,
}

return {
	get_language_id = function(bufnr, filetype)
		if filetype ~= "json" then
			return filetype
		end

		-- Shopify theme files accept comments and may have a generated header.
		for dir in vim.fs.parents(vim.api.nvim_buf_get_name(bufnr)) do
			if shopify_theme_json_dirs[vim.fs.basename(dir)] then
				local theme_layout = vim.fs.joinpath(vim.fs.dirname(dir), "layout", "theme.liquid")
				if vim.fn.filereadable(theme_layout) == 1 then
					return "jsonc"
				end
			end
		end

		return filetype
	end,
}
