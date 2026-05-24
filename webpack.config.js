const path = require("path");
const CopyWebpackPlugin = require("copy-webpack-plugin");

module.exports = {
  entry: {
    background: "./src/background.js",
    popup: "./src/popup.js",
    options: "./src/options.js",
    newtab: "./src/newtab.js"
  },
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "[name].js",
    clean: true
  },
  plugins: [
    new CopyWebpackPlugin({
      patterns: [
        { from: "manifest.json", to: "manifest.json" },
        { from: "popup.html", to: "popup.html" },
        { from: "options.html", to: "options.html" },
        { from: "newtab.html", to: "newtab.html" },
        { from: "blocked.html", to: "blocked.html" },
        { from: "styles.css", to: "styles.css" }
      ]
    })
  ]
};
