import DefaultTheme from "vitepress/theme";
import Example from "./components/Example.vue";
import Home from "./components/Home.vue";
import "./style.css";

export default {
    extends: DefaultTheme,
    enhanceApp({ app }) {
        app.component("Home", Home);
        app.component("Example", Example);
    },
};
