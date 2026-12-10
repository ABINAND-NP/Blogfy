
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3">

          {/* Brand Section */}
          <div>
            <Link
              to="/"
              className="text-2xl font-bold text-blue-600"
            >
              BlogSpace
            </Link>

            <p className="mt-3 max-w-sm text-sm leading-6 text-gray-500">
              Discover interesting stories, share your ideas and
              explore knowledge from different perspectives.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 font-semibold text-gray-800">
              Quick Links
            </h3>

            <ul className="space-y-3 text-sm text-gray-500">
              <li>
                <Link
                  to="/"
                  className="hover:text-blue-600"
                >
                  Home
                </Link>
              </li>

              <li>
                <Link
                  to="/login"
                  className="hover:text-blue-600"
                >
                  Login
                </Link>
              </li>

              <li>
                <Link
                  to="/register"
                  className="hover:text-blue-600"
                >
                  Register
                </Link>
              </li>
            </ul>
          </div>

          {/* About Section */}
          <div>
            <h3 className="mb-4 font-semibold text-gray-800">
              About BlogSpace
            </h3>

            <p className="text-sm leading-6 text-gray-500">
              A platform where readers discover published blogs
              and writers share their thoughts with the community.
            </p>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-10 border-t border-gray-200 pt-6 text-center">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} BlogSpace. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
