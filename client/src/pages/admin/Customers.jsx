
import { useEffect, useMemo, useState } from "react";
import API from "../../api/axios";

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch customers
  const fetchCustomers = async () => {
    try {
      setLoading(true);

      const response = await API.get("/auth/customers");

      setCustomers(response.data.customers || []);
      setError("");
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Failed to load customers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Search customers
  const filteredCustomers = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return customers.filter(
      (customer) =>
        customer.name?.toLowerCase().includes(searchValue) ||
        customer.email?.toLowerCase().includes(searchValue)
    );
  }, [customers, search]);

  // Activate / deactivate customer
  const handleToggleStatus = async (customer) => {
    const action = customer.isActive ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this customer account?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(customer._id);
      setError("");

      await API.put(`/auth/customers/${customer._id}/status`, {
        isActive: !customer.isActive,
      });

      setCustomers((prevCustomers) =>
        prevCustomers.map((item) =>
          item._id === customer._id
            ? { ...item, isActive: !item.isActive }
            : item
        )
      );
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Failed to update customer status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-600">
        Loading customers...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Manage Customers
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          View and manage registered customer accounts.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Customer Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total Customers</p>
          <h2 className="mt-2 text-3xl font-bold text-gray-800">
            {customers.length}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Active Customers</p>
          <h2 className="mt-2 text-3xl font-bold text-green-600">
            {customers.filter((customer) => customer.isActive).length}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Inactive Customers</p>
          <h2 className="mt-2 text-3xl font-bold text-red-600">
            {customers.filter((customer) => !customer.isActive).length}
          </h2>
        </div>
      </div>

      {/* Search */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by customer name or email..."
          className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {/* Customer Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 p-5">
          <h2 className="text-lg font-semibold text-gray-800">
            All Customers
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Showing {filteredCustomers.length} of {customers.length} customers
          </p>
        </div>

        {filteredCustomers.length === 0 ? (
          <div className="p-10 text-center">
            <h3 className="font-semibold text-gray-800">
              No customers found
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Try another search term.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-4 font-medium">Customer</th>
                  <th className="px-5 py-4 font-medium">Email</th>
                  <th className="px-5 py-4 font-medium">Joined Date</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredCustomers.map((customer) => (
                  <tr key={customer._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                          {customer.name?.charAt(0).toUpperCase()}
                        </div>

                        <span className="font-medium text-gray-800">
                          {customer.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {customer.email}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {new Date(customer.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          customer.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {customer.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(customer)}
                        disabled={updatingId === customer._id}
                        className={`font-medium disabled:opacity-50 ${
                          customer.isActive
                            ? "text-red-600 hover:text-red-800"
                            : "text-green-600 hover:text-green-800"
                        }`}
                      >
                        {updatingId === customer._id
                          ? "Updating..."
                          : customer.isActive
                          ? "Deactivate"
                          : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Customers;
