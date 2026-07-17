import nextConfig from "eslint-config-next";

const eslintConfig = [
  ...nextConfig,
  {
    ignores: ["node_modules/**", "public/sw.js"],
  },
  {
    rules: {
      // Data-fetching on mount via useEffect is intentional for this real-time app.
      "react-hooks/set-state-in-effect": "off",
      "@next/next/no-img-element": "off",
    },
  },
];

export default eslintConfig;

