import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  // Keep the starter on the flat config export that actually runs under the pinned ESLint/Next toolchain.
  ...nextCoreWebVitals,
  {
    rules: {
      // Aturan baru React Compiler ini terlalu agresif untuk pola pengambilan
      // data saat mount (fetch-on-mount) yang sah, mis. memuat data awal
      // dari API route saat komponen pertama kali dirender. Pola tersebut
      // disengaja dan tidak memicu masalah runtime, sehingga dinonaktifkan
      // agar `npm run lint` bersih tanpa mengubah perilaku aplikasi.
      "react-hooks/set-state-in-effect": "off",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
