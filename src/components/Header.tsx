import { useState } from "react";
import ProfileImage from "../assets/images/profile.png";
import ProfileImageHover from "../assets/images/profile1.png";
import { ReactComponent as VerifiedCheck } from "../assets/svg/verified-check.svg";
import { ReactComponent as Location } from "../assets/svg/location.svg";
import { IoNewspaperOutline } from "react-icons/io5";
import { FaAngleRight } from "react-icons/fa";
import { IoIosSend } from "react-icons/io";
import { personalLinks } from "../constants/personal";
import AchievementButton from "./AchievementButton";
import { motion } from "framer-motion";

const Header = () => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <header className="w-full h-auto pt-10 lg:pt-16 pb-6 relative overflow-visible">
      {/* Decorative top ambient glow */}
      <div className="absolute top-0 left-1/4 w-72 h-72 bg-gradient-to-r from-blue-500/10 to-violet-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 lg:gap-10">
        {/* Profile Image Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative w-36 h-36 sm:w-28 sm:h-28 lg:w-32 lg:h-32 xl:w-38 xl:h-38 flex-shrink-0 group"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={() => setIsHovered(true)}
          onTouchEnd={() => setIsHovered(false)}
        >
          {/* Animated gradient ring */}
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-500 via-indigo-400 to-violet-500 rounded-3xl blur-[1.5px] opacity-70 group-hover:opacity-100 transition-opacity duration-500" />
          
          <div className="absolute inset-[3px] bg-background rounded-[21px] overflow-hidden shadow-xl">
            <img
              src={ProfileImage}
              alt="Profile"
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-in-out ${
                isHovered ? "opacity-0 scale-105" : "opacity-100 scale-100"
              }`}
            />
            <img
              src={ProfileImageHover}
              alt="Profile Hover"
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-in-out ${
                isHovered ? "opacity-100 scale-100" : "opacity-0 scale-95"
              }`}
            />
          </div>
        </motion.div>

        {/* Profile Text & Actions */}
        <div className="flex flex-col items-center sm:items-start gap-3.5 flex-1 min-w-0 text-center sm:text-left">
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex flex-col items-center sm:items-start gap-2 w-full"
          >
            <div className="flex items-center justify-center sm:justify-start gap-2.5 w-full">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white leading-none">
                Michael Joshua B. Paloa
              </h1>
              <div className="relative group shrink-0">
                <VerifiedCheck className="w-5 h-5 text-blue-500 fill-blue-500 dark:text-blue-400 dark:fill-blue-400 animate-pulse" />
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-gray-900 text-white text-[10px] py-1 px-2.5 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                  Verified Developer
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs lg:text-sm font-semibold text-gray-500 dark:text-gray-400">
              <Location className="w-4 h-4 text-blue-500 dark:text-blue-400 shrink-0 animate-bounce" style={{ animationDuration: "2s" }} />
              <span>Libertad, Bunawan, Agusan del Sur, Philippines</span>
            </div>

            <h2 className="text-base lg:text-lg font-semibold text-gray-800 dark:text-gray-300 mt-0.5 flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="text-gradient-primary font-bold">Front-end Developer</span>
              <span className="text-gray-300 dark:text-gray-700">|</span>
              <span className="text-gray-650 dark:text-gray-400 font-semibold">Web Developer</span>
            </h2>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-wrap items-center justify-center sm:justify-start mt-3 gap-3.5 w-full"
          >
            <a
              href={personalLinks.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-5 bg-gray-900 hover:bg-black dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 font-bold text-xs lg:text-sm rounded-xl transition-all flex items-center gap-2 shadow-md hover:-translate-y-0.5 active:translate-y-0"
            >
              <IoNewspaperOutline className="w-4 h-4" />
              Resume
              <FaAngleRight className="w-3.5 h-3.5" />
            </a>
            <a
              href={personalLinks.email}
              className="h-10 px-5 border border-gray-300 dark:border-gray-700 text-gray-750 dark:text-gray-300 font-bold text-xs lg:text-sm rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:border-gray-400 dark:hover:border-gray-605 transition-all flex items-center gap-2 shadow-sm hover:-translate-y-0.5 active:translate-y-0"
            >
              <IoIosSend className="w-4.5 h-4.5" />
              Send Email
            </a>
            <AchievementButton />
          </motion.div>
        </div>
      </div>
    </header>
  );
};

export default Header;
