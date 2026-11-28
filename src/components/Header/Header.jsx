
import React, { useEffect, useMemo, useRef, useState } from "react";
import "./Header.css";

import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  Search,
  Bell,
  LogOut,
  UserRound,
  Edit,
  FolderKanban,
  CheckSquare,
  ArrowRight,
  Menu,
  X,
} from "lucide-react";

import nav from "../../config/navigation";
import usePersistentState from "../../hooks/usePersistentState";
import { initialProjects } from "../../data/workspaceSeed";
import initialTasks from "../../data/initialTasks";

const featureLinks = [
  {
    name: "AI Assistant",
    path: "/ai",
    keywords: "ai assistant artificial intelligence ask ai",
  },
  {
    name: "Profile",
    path: "/overview",
    keywords: "profile overview account",
  },
  {
    name: "Edit Profile",
    path: "/overview/settings",
    keywords: "edit profile settings personal info",
  },
  {
    name: "Profile Tasks",
    path: "/overview/tasks",
    keywords: "profile tasks personal tasks",
  },
  {
    name: "Profile Files",
    path: "/overview/files",
    keywords: "profile files uploads",
  },
  {
    name: "Join Meeting",
    path: "/join-meeting",
    keywords: "join meeting video call",
  },
];

function Header() {
  const [search, setSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const [read, setRead] = usePersistentState(
    "collabspace_notifications_read",
    false
  );

  const [profile] = usePersistentState("collabspace_profile", {
    name: "Mohamed Salah",
    job: "UI/UX Designer",
  });

  const [projects] = usePersistentState(
    "collabspace_projects",
    initialProjects
  );

  const [tasks] = usePersistentState(
    "collabspace_tasks",
    initialTasks
  );

  const navigate = useNavigate();
  const location = useLocation();

  let session = null;

  try {
    session = JSON.parse(
      localStorage.getItem("collabspace_demo_session") ||
        sessionStorage.getItem("collabspace_demo_session") ||
        "null"
    );
  } catch {
    session = null;
  }

  const searchRef = useRef(null);
  const profileRef = useRef(null);
  const notificationsRef = useRef(null);
  const mobileMenuRef = useRef(null);

  const logout = () => {
    localStorage.removeItem("collabspace_demo_session");
    sessionStorage.removeItem("collabspace_demo_session");

    setShowProfileMenu(false);
    setShowMobileMenu(false);

    navigate("/signin", { replace: true });
  };

  // Search results
  const searchResults = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return [];

    const pages = nav.map(([name, path]) => ({
      name,
      path,
      type: "Page",
      keywords: name.toLowerCase(),
    }));

    const links = featureLinks.map((item) => ({
      ...item,
      type: "Feature",
    }));

    const projectResults = projects
      .filter(
        (item) =>
          item?.name &&
          item.name.toLowerCase().includes(query)
      )
      .map((project) => ({
        name: project.name,
        path: "/projects/details",
        type: "Project",
        project,
        keywords: project.name.toLowerCase(),
      }));

    const taskResults = tasks
      .filter(
        (item) =>
          item?.title &&
          `${item.title} ${item.desc || ""} ${
            item.project || ""
          }`
            .toLowerCase()
            .includes(query)
      )
      .map((task) => ({
        name: task.title,
        path: "/tasks",
        type: "Task",
        task,
        keywords: `${task.title} ${task.desc || ""} ${
          task.project || ""
        }`.toLowerCase(),
      }));

    return [...pages, ...links, ...projectResults, ...taskResults]
      .filter((item) =>
        `${item.name} ${item.keywords || ""}`
          .toLowerCase()
          .includes(query)
      )
      .filter(
        (item, index, all) =>
          all.findIndex(
            (other) =>
              other.name === item.name &&
              other.path === item.path &&
              other.type === item.type
          ) === index
      )
      .slice(0, 8);
  }, [search, projects, tasks]);

  // Open search result
  const openResult = (result) => {
    if (result.project) {
      navigate(result.path, {
        state: { project: result.project },
      });
    } else if (result.task) {
      navigate(result.path, {
        state: { searchTask: result.task.title },
      });
    } else {
      navigate(result.path);
    }

    setSearch("");
    setSearchFocused(false);
    setShowMobileMenu(false);
  };

  // Search keyboard controls
  const handleSearchKeyDown = (event) => {
    if (event.key === "Escape") {
      setSearch("");
      setSearchFocused(false);
      event.currentTarget.blur();
    }

    if (event.key === "Enter" && searchResults.length > 0) {
      openResult(searchResults[0]);
    }
  };

  // Close menus when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setSearchFocused(false);
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setShowProfileMenu(false);
      }

      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }

      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target)
      ) {
        setShowMobileMenu(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    setShowMobileMenu(false);
  }, [location.pathname]);

  return (
    <header className="topbar">
      {/* Brand */}
      <NavLink to="/" className="brand">
        Collabspace
      </NavLink>

      {/* Desktop Navigation */}
      <nav className="mainnav">
        {nav.map(([name, path]) => (
          <NavLink
            key={name}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              isActive ||
              (path === "/" && location.pathname === "/ai") ||
              (path === "/meetings" &&
                location.pathname.startsWith("/join-meeting"))
                ? "active"
                : ""
            }
          >
            {name}
          </NavLink>
        ))}
      </nav>

      {/* Actions */}
      <div className="top-actions">
        {/* Search */}
        <div className="header-search-wrap" ref={searchRef}>
          <div className="searchbox">
            <Search size={17} />

            <input
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onKeyDown={handleSearchKeyDown}
              aria-label="Search pages, features, projects and tasks"
              aria-expanded={
                searchFocused && search.trim().length > 0
              }
            />
          </div>

          {searchFocused && search.trim() && (
            <div
              className="header-search-results"
              role="listbox"
            >
              {searchResults.length ? (
                searchResults.map((result, index) => (
                  <button
                    type="button"
                    className="header-search-result"
                    key={`${result.type}-${result.name}-${index}`}
                    onClick={() => openResult(result)}
                  >
                    <span className="header-search-result-icon">
                      {result.type === "Project" ? (
                        <FolderKanban size={16} />
                      ) : result.type === "Task" ? (
                        <CheckSquare size={16} />
                      ) : (
                        <Search size={16} />
                      )}
                    </span>

                    <span className="header-search-result-text">
                      <b>{result.name}</b>
                      <small>{result.type}</small>
                    </span>

                    <ArrowRight
                      size={14}
                      className="header-search-result-arrow"
                    />
                  </button>
                ))
              ) : (
                <div className="header-search-empty">
                  No results found
                </div>
              )}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div
          className="notification-wrap"
          ref={notificationsRef}
        >
          <button
            type="button"
            className="icon-btn"
            aria-label="Notifications"
            onClick={() => {
              setShowNotifications((value) => !value);
              setRead(true);
              setShowProfileMenu(false);
              setShowMobileMenu(false);
            }}
          >
            <Bell size={19} />

            {!read && <i className="dot" />}
          </button>

          {showNotifications && (
            <div className="notification-popover">
              <b>Notifications</b>

              <p>Your workspace is up to date.</p>

              <button
                type="button"
                onClick={() => setShowNotifications(false)}
              >
                Close
              </button>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="profile-menu-wrap" ref={profileRef}>
          <button
            type="button"
            className="user-chip profile-menu-trigger"
            aria-label="Open profile menu"
            aria-expanded={showProfileMenu}
            onClick={() => {
              setShowProfileMenu((value) => !value);
              setShowNotifications(false);
              setShowMobileMenu(false);
            }}
          >
            <span className="user-label">
              <b>
                {session?.name ||
                  profile.name ||
                  "Mohamed Salah"}
              </b>

              <small>{profile.job || "UI/UX"}</small>
            </span>

            <img
              src="https://i.pravatar.cc/80?img=12"
              alt="Profile avatar"
            />
          </button>

          {showProfileMenu && (
            <div className="profile-dropdown">
              <NavLink
                to="/overview"
                onClick={() => setShowProfileMenu(false)}
              >
                <UserRound size={16} />
                Profile
              </NavLink>

              <NavLink
                to="/overview/settings"
                onClick={() => setShowProfileMenu(false)}
              >
                <Edit size={16} />
                Edit Profile
              </NavLink>

              <button
                type="button"
                onClick={logout}
              >
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          )}
        </div>

        {/* Mobile Navigation Toggle */}
        <div
          className="mobile-menu-wrap"
          ref={mobileMenuRef}
        >
          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={
              showMobileMenu
                ? "Close navigation menu"
                : "Open navigation menu"
            }
            aria-expanded={showMobileMenu}
            onClick={() => {
              setShowMobileMenu((value) => !value);
              setShowNotifications(false);
              setShowProfileMenu(false);
            }}
          >
            {showMobileMenu ? (
              <X size={22} />
            ) : (
              <Menu size={22} />
            )}
          </button>

          {/* Mobile Navigation Dropdown */}
          {showMobileMenu && (
            <nav className="mobile-nav">
              {nav.map(([name, path]) => (
                <NavLink
                  key={name}
                  to={path}
                  end={path === "/"}
                  className={({ isActive }) =>
                    isActive ||
                    (path === "/" &&
                      location.pathname === "/ai") ||
                    (path === "/meetings" &&
                      location.pathname.startsWith(
                        "/join-meeting"
                      ))
                      ? "active"
                      : ""
                  }
                  onClick={() => setShowMobileMenu(false)}
                >
                  {name}
                </NavLink>
              ))}
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
