/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        openSans: {
          bold: ['OpenSans-Bold'],
          semibold: ['OpenSans-Semibold'],
          medium: ['OpenSans-Medium'],
          regular: ['OpenSans-Regular'],
        },
        poppins: {
          bold: ['Poppins-Bold'],
          semibold: ['Poppins-Semibold'],
          medium: ['Poppins-Medium'],
          regular: ['Poppins-Regular'],
        },
      },
    },
  },
};

// module.exports = {
//   theme: {
//     extend: {
//       fontFamily: {
//         openSans: {
//           bold: ['OpenSans-Bold'],
//           semibold: ['OpenSans-Semibold'],
//           medium: ['OpenSans-Medium'],
//           regular: ['OpenSans-Regular'],
//         },
//         poppins: {
//           bold: ['Poppins-Bold'],
//           semibold: ['Poppins-Semibold'],
//           medium: ['Poppins-Medium'],
//           regular: ['Poppins-Regular'],
//         },
//       },
//     },
//   },
// };
