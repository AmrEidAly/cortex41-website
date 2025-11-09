import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { SEOHreflang } from "./components/SEOHreflang";
import { CartProvider } from "./contexts/CartContext";
import Home from "./pages/Home";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminContactSubmissions from "./pages/admin/ContactSubmissions";
import AdminBlogPosts from "./pages/admin/BlogPosts";
import AdminOrders from "./pages/admin/Orders";
import AdminMediaLibrary from "./pages/admin/MediaLibrary";
import AdminProductManagement from "./pages/admin/ProductManagement";
import AdminSiteSettings from "./pages/admin/SiteSettings";
import AdminCustomers from "./pages/admin/Customers";
import APISettings from "./pages/admin/APISettings";
import TranslationManager from "./pages/admin/TranslationManager";
import UseCases from "./pages/UseCases";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Orders from "./pages/dashboard/Orders";
import Subscriptions from "./pages/dashboard/Subscriptions";
import Profile from "./pages/dashboard/Profile";
import MyAccount from "./pages/MyAccount";
import CMS from "./pages/CMS";
import Checkout from "@/pages/Checkout";
import OrderConfirmation from "@/pages/OrderConfirmation";
import Header from "./components/Header";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import { LanguageDetectionProvider } from "./components/LanguageDetectionProvider";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <>
      <Header />
      <main>
        <Switch>
          <Route path={"/"} component={Home} />
          <Route path={"/use-cases"} component={UseCases} />
          <Route path={"/products"} component={Products} />
          <Route path="/products/:id" component={ProductDetail} />
          <Route path={"/about"} component={About} />
          <Route path={"/contact"} component={Contact} />
          <Route path={"/blog"} component={Blog} />
          <Route path={"/blog/:id"} component={BlogPost} />
          <Route path={"/login"} component={Login} />
          <Route path={"/signup"} component={Signup} />
          <Route path={"/dashboard"} component={Dashboard} />
          <Route path={"/dashboard/orders"} component={Orders} />
          <Route path={"/dashboard/subscriptions"} component={Subscriptions} />
          <Route path={"/dashboard/profile"} component={Profile} />
          <Route path={"/my-account"} component={MyAccount} />
          <Route path="/checkout" component={Checkout} />
          <Route path="/order-confirmation" component={OrderConfirmation} />
          <Route path={"/admin"} component={AdminDashboard} />
          <Route path={"/admin/contact-submissions"} component={AdminContactSubmissions} />
          <Route path={"/admin/blog-posts"} component={AdminBlogPosts} />
          <Route path={"/admin/orders"} component={AdminOrders} />
          <Route path={"/admin/media"} component={AdminMediaLibrary} />
          <Route path={"/admin/products"} component={AdminProductManagement} />
          <Route path={"/admin/settings"} component={AdminSiteSettings} />
          <Route path={"/admin/users"} component={AdminCustomers} />
          <Route path={"/admin/api-settings"} component={APISettings} />
          <Route path={"/admin/translations"} component={TranslationManager} />
          <Route path={"/cms"} component={CMS} />
          <Route path={"/404"} component={NotFound} />
          {/* Final fallback route */}
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="dark"
        // switchable
      >
        <LanguageDetectionProvider
          autoDetect={true}
          debug={false}
          onLanguageDetected={(lang) => {
            if (process.env.NODE_ENV === 'development') {
              console.log('Language auto-detected:', lang.nativeName);
            }
          }}
        >
          <CartProvider>
            <TooltipProvider>
              <Toaster />
              <Router />
            </TooltipProvider>
          </CartProvider>
        </LanguageDetectionProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

