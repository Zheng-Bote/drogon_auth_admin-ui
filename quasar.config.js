import { configure } from "quasar/wrappers";

export default configure(function (/* ctx */) {
  return {
    boot: ["axios"],
    css: ["app.scss"],
    extras: ["material-icons"],
    build: {
      target: {
        browser: ["es2019", "edge88", "firefox78", "chrome87", "safari13.1"],
        node: "node16",
      },
      vueRouterMode: "hash",
      alias: {
        layouts: "/src/layouts",
        pages: "/src/pages",
        boot: "/src/boot",
      },
    },
    devServer: {
      open: true,
      proxy: {
        '/api': {
          target: 'http://localhost:8849',
          changeOrigin: true,
        }
      }
    },
    framework: {
      config: {},
      plugins: ["Notify", "Dialog"],
    },
    animations: [],
  };
});
