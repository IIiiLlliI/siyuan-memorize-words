const path = require("path");
const CopyPlugin = require("copy-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const ZipPlugin = require("zip-webpack-plugin");
module.exports = (_, argv) => {
  const prod = argv.mode === "production";
  const plugins = [new MiniCssExtractPlugin({ filename: prod ? "dist/index.css" : "index.css" })];
  if (prod) plugins.push(new CopyPlugin({ patterns: ["plugin.json", "README.md", "README_zh_CN.md", "LICENSE", "CHANGELOG.md", "icon.png", "preview.png", { from: "assets", to: "dist/assets" }] }));
  if (prod) plugins.push(new ZipPlugin({ filename: "package.zip", path: path.resolve(__dirname, "dist"), pathMapper: p => p.replace(/^dist[\\/]/, "") }));
  return {
    mode: argv.mode || "development", watch: argv.mode !== "production",
    entry: { index: "./src/index.ts" }, output: { filename: prod ? "dist/index.js" : "index.js", path: __dirname, libraryTarget: "commonjs2", clean: false },
    externals: { siyuan: "siyuan" }, resolve: { extensions: [".ts", ".js"] },
    module: { rules: [{ test: /\.ts$/, use: "esbuild-loader", exclude: /node_modules/ }, { test: /\.css$/, use: [MiniCssExtractPlugin.loader, "css-loader"] }] },
    plugins,
  };
};





