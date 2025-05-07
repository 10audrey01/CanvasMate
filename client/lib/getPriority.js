export const getPriorityColor = (selectedPriority) => {
    const colors = {
        Low: "bg-green-100 text-green-800 border-green-300",
        Medium: "bg-yellow-100 text-yellow-800 border-yellow-300",
        High: "bg-red-100 text-red-800 border-red-300",
    };
    return colors[selectedPriority] || colors.Medium;
};

export const getPriorityDot = (selectedPriority) => {
    const colors = {
        Low: "bg-green-500",
        Medium: "bg-yellow-500",
        High: "bg-red-500",
    };
    return colors[selectedPriority] || colors.Medium;
};