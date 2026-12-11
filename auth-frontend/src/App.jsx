// import {
//     BrowserRouter,
//     Routes,
//     Route,
//     Navigate
// } from "react-router-dom";

// import { AuthProvider } from "./context/AuthContext";

// import Register from "./pages/Register";
// import Login from "./pages/Login";
// import Dashboard from "./pages/Dashboard";
// import VerifyEmail from "./pages/VerifyEmail";
// import ForgotPassword from "./pages/ForgotPassword";
// import ResetPassword from "./pages/ResetPassword";

// import ProtectedRoute from "./components/ProtectedRoute";

// function App() {

//     return (
//         <BrowserRouter>

//             <AuthProvider>

//                 <Routes>

//                     <Route
//                         path="/"
//                         element={<Navigate to="/login" replace />}
//                     />

//                     <Route
//                         path="/register"
//                         element={<Register />}
//                     />

//                     <Route
//                         path="/login"
//                         element={<Login />}
//                     />

//                     <Route element={<ProtectedRoute />}>

//                         <Route
//                             path="/dashboard"
//                             element={<Dashboard />}
//                         />

//                     </Route>

//                 </Routes>

//             </AuthProvider>

//         </BrowserRouter>
//     );
// }

// export default App;


import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import VerifyEmail from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route path="/" element={<Navigate to="/login" replace />} />

                    <Route path="/register" element={<Register />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/verify-email" element={<VerifyEmail />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password" element={<ResetPassword />} />

                    <Route element={<ProtectedRoute />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                    </Route>
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;