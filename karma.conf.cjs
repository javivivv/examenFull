// Configuración de Karma: ejecuta las pruebas Jasmine (carpeta test/) en Chrome sin ventana
// y genera el reporte de cobertura en la carpeta coverage/.
//
// Uso:  npm test           -> ejecuta todo una vez y genera la cobertura
//       npm run test:watch -> deja Karma abierto y repite las pruebas al guardar un archivo
//
// ¿Por qué webpack y Babel? El navegador no entiende JSX ni los "import" de los componentes
// React tal como están escritos. Antes de ejecutar las pruebas, webpack junta cada archivo de
// prueba con lo que importa, y Babel traduce el JSX a JavaScript normal. Además, Babel marca
// ("instrumenta") el código de src/ con babel-plugin-istanbul para medir qué líneas se ejecutaron.
const path = require("node:path");
const webpack = require("webpack");

const presetsBabel = [
    ["@babel/preset-env", { targets: "last 2 Chrome versions" }],
    ["@babel/preset-react", { runtime: "automatic" }]
];

module.exports = function (config) {
    config.set({
        basePath: "",
        frameworks: ["jasmine", "webpack"],

        files: [
            { pattern: "test/**/*.spec.@(js|jsx)", watched: false },
            // Las imágenes reales de la tienda, para que las pruebas que las muestran no den error 404
            { pattern: "public/imagenes/*", included: false, served: true, watched: false }
        ],
        proxies: { "/imagenes/": "/base/public/imagenes/" },
        preprocessors: { "test/**/*.spec.@(js|jsx)": ["webpack"] },

        webpack: {
            mode: "development",
            devtool: "inline-source-map",
            resolve: { extensions: [".js", ".jsx"] },
            module: {
                rules: [
                    {
                        // Código de la aplicación: se traduce y se instrumenta para la cobertura
                        test: /\.jsx?$/,
                        include: path.resolve(__dirname, "src"),
                        use: { loader: "babel-loader", options: { presets: presetsBabel, plugins: ["istanbul"] } }
                    },
                    {
                        // Archivos de prueba: solo se traducen (no se mide su cobertura)
                        test: /\.jsx?$/,
                        include: path.resolve(__dirname, "test"),
                        use: { loader: "babel-loader", options: { presets: presetsBabel } }
                    }
                ]
            },
            plugins: [
                // Variables que Vite entrega en import.meta.env; aquí se definen con valores de prueba
                new webpack.DefinePlugin({
                    "import.meta.env.VITE_API_URL": JSON.stringify("http://localhost:8080"),
                    "import.meta.env.BASE_URL": JSON.stringify("/")
                })
            ]
        },

        reporters: ["progress", "coverage"],
        coverageReporter: {
            dir: "coverage",
            reporters: [
                { type: "html", subdir: "html" },   // abrir coverage/html/index.html en el navegador
                { type: "text-summary" },           // resumen en la terminal
                { type: "lcovonly", subdir: "." }   // formato estándar para otras herramientas
            ]
        },

        // Chrome sin ventana. --no-sandbox permite ejecutarlo también dentro de Docker o en Linux como root.
        browsers: ["ChromeHeadlessSinSandbox"],
        customLaunchers: {
            ChromeHeadlessSinSandbox: { base: "ChromeHeadless", flags: ["--no-sandbox"] }
        },

        singleRun: true,
        autoWatch: false
    });
};