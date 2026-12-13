import React, { createContext, useState, useContext, useEffect } from "react";
import { db, auth } from "../config/firebase";
import {
  collection,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  setDoc,
} from "firebase/firestore";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";

const OWNER_UID = "hWqgVnEVnKdlQFthzWjYAHC5qVh2";
const AdminContext = createContext();

// Default blog data
const DEFAULT_BLOGS = [
  {
    id: 1,
    title: "Intro Study on Time Series",
    category: "Finance",
    tags: ["time-series", "finance", "data-analysis"],
    description:
      "An introduction to time series analysis in finance. Learn the basics of trends, seasonality, and forecasting methods.",
    link: "https://empfinapp-8spcznpsdj8aexevn6etsg.streamlit.app",
  },
  {
    id: 2,
    title: "Conways Game of Life",
    category: "streamlit",
    tags: ["design-pattern", "fluent-api", "streamlit"],
    description: "Conway's game of life simulation built with Streamlit",
    link: "https://pewapplepie-gameoflifesimulator-gameoflifesim-ko6n7q.streamlit.app",
  },
  {
    id: 3,
    title: "Rusty Game of Life",
    category: "rust",
    tags: ["web-assembly", "rust"],
    description: "Conway's game of life implemented in Rust with WebAssembly",
    link: "rust_gameoflife",
  },
  {
    id: 4,
    title: "My New Project",
    category: "project",
    tags: ["react", "demo"],
    description: "A placeholder for my new awesome project.",
    link: "new_project",
  },
];

const DEFAULT_GET_IN_TOUCH = {
  title: "About",
  content:
    "My recent focus is on building a tech + education startup. Still in stealth mode. Will update more in future! Exciting!!!\n\nI'd love to collaborate so don't hesitate to connect with me whether it's a new project or just to share and explore ideas.",
};

const DEFAULT_CV_CONTENT = {
  workExperience: {
    title: "Work Experience",
    content:
      "Role / Company, Year\nShort context here\n• Key result\n\nNext role / Company, Year\nShort context here",
  },
  education: {
    title: "Education",
    content: "Degree / School, Year\nShort context here",
  },
};

export const AdminProvider = ({ children }) => {
  const [blogs, setBlogs] = useState(DEFAULT_BLOGS);
  const [getInTouchContent, setGetInTouchContent] = useState(DEFAULT_GET_IN_TOUCH);
  const [cvContent, setCVContent] = useState(DEFAULT_CV_CONTENT);
  const [user, setUser] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  // Buffer loading state to prevent flash of login screen
  const [authLoading, setAuthLoading] = useState(true);

  // Handle Authentication State
  useEffect(() => {
    if (!auth) {
      setAuthLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser?.uid === OWNER_UID) {
        setUser(currentUser);
      } else {
        setUser(null);
        if (currentUser) signOut(auth).catch(() => console.error("Sign-out failed"));
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Initialize Data from Firestore
  useEffect(() => {
    if (!db) {
      setLoading(false);
      return;
    }
    const initializeData = async () => {
      try {
        // Load blogs
        const [blogsSnapshot, contentSnapshot] = await Promise.all([
          getDocs(collection(db, "blogs")),
          getDocs(collection(db, "content")),
        ]);
        if (blogsSnapshot.empty) {
          setBlogs(DEFAULT_BLOGS);
        } else {
          const blogsData = blogsSnapshot.docs.map((doc) => ({
            ...doc.data(),
            id: parseInt(doc.id),
          }));
          setBlogs(blogsData);
        }

        // Load get in touch content
        const getInTouchData = contentSnapshot.docs.find((d) => d.id === "getInTouch");
        if (getInTouchData) {
          setGetInTouchContent(getInTouchData.data());
        }

        // Load CV content
        const cvData = contentSnapshot.docs.find((d) => d.id === "cv");
        if (cvData) {
          setCVContent({ ...DEFAULT_CV_CONTENT, ...cvData.data() });
        }
      } catch (error) {
        console.error("Error initializing Firebase data:", error);
        setLoadFailed(true);
        // Fallback to defaults if Firebase fails
        setBlogs(DEFAULT_BLOGS);
        setGetInTouchContent(DEFAULT_GET_IN_TOUCH);
        setCVContent(DEFAULT_CV_CONTENT);
      } finally {
        setLoading(false);
      }
    };

    initializeData();
  }, []);

  const login = async (email, password) => {
    if (!auth) throw new Error("Firebase is not configured for this preview.");
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      if (result.user.uid !== OWNER_UID) throw new Error("Access denied");
      return true;
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  function requireOwner() {
    if (auth?.currentUser?.uid !== OWNER_UID) throw new Error("Owner sign-in required");
  }

  const addBlog = async (blog) => {
    requireOwner();
    try {
      const newBlog = {
        ...blog,
        id: Math.max(...blogs.map((b) => b.id), 0) + 1,
      };
      await setDoc(doc(db, "blogs", newBlog.id.toString()), newBlog);
      const updatedBlogs = [...blogs, newBlog];
      setBlogs(updatedBlogs);
      return newBlog;
    } catch (error) {
      console.error("Error adding blog:", error);
      throw error;
    }
  };

  const updateBlog = async (id, updatedBlog) => {
    requireOwner();
    try {
      await updateDoc(doc(db, "blogs", id.toString()), updatedBlog);
      setBlogs(current => current.map(blog =>
        blog.id === id ? { ...blog, ...updatedBlog } : blog
      ));
    } catch (error) {
      console.error("Error updating blog:", error);
      throw error;
    }
  };

  const deleteBlog = async (id) => {
    requireOwner();
    try {
      await deleteDoc(doc(db, "blogs", id.toString()));
      const updatedBlogs = blogs.filter((blog) => blog.id !== id);
      setBlogs(updatedBlogs);
    } catch (error) {
      console.error("Error deleting blog:", error);
      throw error;
    }
  };

  const updateGetInTouchContent = async (content) => {
    requireOwner();
    try {
      await setDoc(doc(db, "content", "getInTouch"), content);
      setGetInTouchContent(content);
    } catch (error) {
      console.error("Error updating get in touch content:", error);
      throw error;
    }
  };

  const updateResumeSection = async (key, writing) => {
    requireOwner();
    const section = { ...cvContent[key], content: writing.text, writing };
    await setDoc(doc(db, "content", "cv"), { [key]: section }, { mergeFields: [key] });
    setCVContent(current => ({ ...current, [key]: section }));
  };

  const updateCVContent = async (content) => {
    requireOwner();
    try {
      await setDoc(doc(db, "content", "cv"), content);
      setCVContent(content);
    } catch (error) {
      console.error("Error updating CV content:", error);
      throw error;
    }
  };

  return (
    <AdminContext.Provider
      value={{
        blogs,
        getInTouchContent,
        cvContent,
        isAuthenticated: user?.uid === OWNER_UID,
        user,
        loadFailed,
        updateResumeSection,
        loading: loading || authLoading,
        login,
        logout,
        addBlog,
        updateBlog,
        deleteBlog,
        updateGetInTouchContent,
        updateCVContent,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdmin must be used within AdminProvider");
  }
  return context;
};
