/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./index.html", "./src/**/*.{vue,html,js,ts}"],
    theme: {
        extend: {
            screens: {
                xs: "475px", // Defina o ponto de interrupção para telas menores que sm
            },
            colors: {
                primaryDark: "#081826",
            },
        },
    },
    darkMode: "class", // ou 'media' ou 'class'
    plugins: [],
};
