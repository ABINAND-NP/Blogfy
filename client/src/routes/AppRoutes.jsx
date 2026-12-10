
import { Routes, Route } from "react-router-dom";

// Components
import ProtectedRoute from "../components/ProtectedRoute";

// Layouts
import AdminLayout from "../Layouts/AdminLayout";
import CustomerLayout from "../Layouts/CustomerLayout";

// Public Pages

// Customer Pages
import CustomerDashboard from "../pages/customer/CustomerDashboard";
import MyBlogs from "../pages/customer/MyBlogs";
import CreateBlog from "../pages/customer/CreateBlog";
import EditBlog from "../pages/customer/EditBlog";
import MyRequests from "../pages/customer/MyRequests";

// Admin Pages
import AdminDashboard from "../pages/admin/AdminDashboard";
import AllBlogs from "../pages/admin/AllBlogs";
import BlogRequests from "../pages/admin/BlogRequests";
import ManageCategories from "../pages/admin/ManageCategories";
import Customers from "../pages/admin/Customers";
import Home from "../pages/public/Home";
import BlogDetails from "../pages/public/BlogDetails";
import Login from "../pages/public/Login";
import Register from "../pages/public/Register";

const AppRoutes = () => {
  return (
    <Routes>

      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/blogs/:id" element={<BlogDetails />} />

      {/* Authentication Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Admin Protected Routes */}
      <Route element={<ProtectedRoute allowedRole="admin" />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="blogs" element={<AllBlogs />} />
          <Route path="blog-requests" element={<BlogRequests />} />
          <Route path="categories" element={<ManageCategories />} />
          <Route path="customers" element={<Customers />} />
        </Route>
      </Route>

      {/* Customer Protected Routes */}
      <Route element={<ProtectedRoute allowedRole="customer" />}>
        <Route path="/customer" element={<CustomerLayout />}>
          <Route index element={<CustomerDashboard />} />
          <Route path="blogs" element={<MyBlogs />} />
          <Route path="create-blog" element={<CreateBlog />} />
          <Route path="edit-blog/:id" element={<EditBlog />} />
          <Route path="requests" element={<MyRequests />} />
        </Route>
      </Route>

    </Routes>
  );
};

export default AppRoutes;
