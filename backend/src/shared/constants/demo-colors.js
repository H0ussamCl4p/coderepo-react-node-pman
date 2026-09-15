export const demoProfileColors = {
	"alex.morgan@pman.dev": { profile: "#1a73e8" },
	"jordan.smith@pman.dev": { profile: "#b85c00" },
	"taylor.johnson@pman.dev": { profile: "#c2185b" },
	"riley.parker@pman.dev": { profile: "#00796b" },
	"casey.bennett@pman.dev": { profile: "#7b1fa2" },
};

export const demoColorFor = (email, variant = "profile") =>
	demoProfileColors[email]?.[variant] || demoProfileColors[email]?.profile || "#5f6368";
