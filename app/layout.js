import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./globals.css";

export const metadata = {
  title: "Navin Kumar K | .NET & Python Django Developer",
  description:
    "Portfolio of Navin Kumar K, Software Developer with 4.3 years of experience in ASP.NET Core, Web API, WPF/WinForms, Python Django and FastAPI.",
  openGraph: {
    title: "Navin Kumar K | .NET & Python Django Developer",
    description: "ASP.NET Core, Web API, Django and FastAPI developer based in Chennai, India.",
    type: "website",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b1220",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-bs-theme="dark">
      <body>
        <noscript>
          <style>{`.reveal,.sk-content{opacity:1!important;transform:none!important}.sk-overlay,.page-loader{display:none!important}.hero-anim{opacity:1!important;animation:none!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
