
const Button = ({ action, icon: Icon }) => {
  return (
    <button className="flex items-center gap-2 bg-linear-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-semibold px-5 py-2 rounded-xl text-base shadow-md hover:shadow-lg transition-all duration-300 ease-in-out hover:cursor-pointer">
      {Icon && <Icon className="text-lg" />}
      <span>{action}</span>
    </button>
  );
};

export default Button;
