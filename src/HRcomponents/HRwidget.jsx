import { motion } from "framer-motion";

const HRwidget = ({ title, count, description, icon: Icon, onClick }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      className="bg-white rounded-xl shadow-md p-6 cursor-pointer hover:shadow-lg transition-all w-full sm:w-80"
      onClick={onClick}
    >
      <div className="flex items-center space-x-4">
        <div className="bg-blue-100 text-blue-600 p-3 rounded-full">
          <Icon size={28} />
        </div>
        <div>
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="text-sm text-gray-500">{description}</p>
        </div>
      </div>
      <p className="text-3xl font-bold text-blue-600 mt-4">{count}</p>
    </motion.div>
  );
};

export default HRwidget;