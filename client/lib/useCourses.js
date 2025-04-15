import axios from "axios";

// import dotenv from "dotenv";
// dotenv.config();

// This hook manages the state of todos and provides functions to fetch, add, delete, and update todos.
const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

export default function useCourses() {
  // Fetch todos from the API when the component mounts
  // and set the state with the fetched data.
  async function fetchCourses() {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/courses`);
      console.log("Fetched courses:", response.data);
    } catch (error) {
      console.error("Error fetching courses:", error);
    }
  }

  return {
    fetchCourses,
  };
}
