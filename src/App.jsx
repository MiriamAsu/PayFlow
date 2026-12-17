import {
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import {
  AnimatePresence,
  motion,
} from "framer-motion";

import DashboardLayout from "./layouts/DashboardLayout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import WalletDashboard from "./pages/WalletDashboard";
import Transactions from "./pages/Transactions";
import TransactionDetailsPage from "./pages/TransactionDetailsPage";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import VerifyEmail from "./pages/VerifyEmail";
import ProtectedRoute from "./components/ProtectedRoute";

function Page({ children }) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 10,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      exit={{
        opacity: 0,
        y: -10,
      }}
      transition={{
        duration: 0.2,
      }}
    >
      {children}
    </motion.div>
  );
}

function AppRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes
        location={location}
        key={location.pathname}
      >
        {/* PUBLIC ROUTES */}

        <Route
          path="/login"
          element={
            <Page>
              <Login />
            </Page>
          }
        />
        <Route
          path="/verify-email/:token"
          element={
           <Page>
            <VerifyEmail />
           </Page>
        }
       />
        <Route
          path="/register"
          element={
            <Page>
              <Register />
            </Page>
          }
        />

        <Route
          path="/forgot-password"
          element={
            <Page>
              <ForgotPassword />
            </Page>
          }
        />

        <Route
          path="/reset-password/:token"
          element={
            <Page>
              <ResetPassword />
            </Page>
          }
        />

        {/* PROTECTED ROUTES */}

        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="/dashboard"
            element={
              <Page>
                <WalletDashboard />
              </Page>
            }
          />

          <Route
            path="/transactions"
            element={
              <Page>
                <Transactions />
              </Page>
            }
          />
        </Route>

        <Route
          path="/transactions/:id"
          element={
            <Page>
              <TransactionDetailsPage />
            </Page>
          }
        />

        {/* DEFAULT */}

        <Route
          path="/"
          element={
            <Navigate
              to="/dashboard"
              replace
            />
          }
        />

        <Route
          path="*"
          element={
            <Navigate
              to="/dashboard"
              replace
            />
          }
        />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return <AppRoutes />;
}
// RESEND EMAIL VERIFICATION
export async function resendVerificationEmail(req, res) {
  try {
    const email = req.body.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        message: "Email address is required.",
      });
    }

    const successMessage =
      "If your account exists and is not verified, a verification email will be sent.";

    const user = await User.findOne({ email });

    if (!user || user.emailVerified === true) {
      return res.json({
        message: successMessage,
      });
    }

    const verificationToken = crypto
      .randomBytes(32)
      .toString("hex");

    user.emailVerificationToken = crypto
      .createHash("sha256")
      .update(verificationToken)
      .digest("hex");

    user.emailVerificationExpires =
      Date.now() + 15 * 60 * 1000;

    await user.save();

    const verificationLink =
      `${process.env.CLIENT_URL}/verify-email/${verificationToken}`;

    try {
      await sendVerificationEmail(
        user.email,
        verificationLink
      );
    } catch (emailError) {
      user.emailVerificationToken = undefined;
      user.emailVerificationExpires = undefined;

      await user.save();

      throw emailError;
    }

    return res.json({
      message: successMessage,
    });

  } catch (error) {
    console.error("RESEND VERIFICATION ERROR:", error);

    return res.status(500).json({
      message: "Unable to send verification email. Please try again.",
    });
  }
}