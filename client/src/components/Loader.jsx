
const Loader = ({
  message = "Loading...",
  fullScreen = false,
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-4 ${
        fullScreen ? "min-h-screen" : "min-h-[200px] w-full"
      }`}
    >
      {/* Spinner */}
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />

      {/* Loading Message */}
      <p className="text-sm font-medium text-gray-500">
        {message}
      </p>
    </div>
  );
};

export default Loader;
