const getImageUrl = (imagePath) => {
  if (!imagePath) return "";

  if (imagePath.startsWith("http")) {
    return imagePath;
  }

  const backendURL = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");

  return `${backendURL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
};

export default getImageUrl;