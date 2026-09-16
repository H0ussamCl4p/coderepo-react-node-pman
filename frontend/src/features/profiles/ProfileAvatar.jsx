import { identityInitials } from "../../shared/utils/identity.js";

export function ProfileAvatar({ label = "", profile, size = "medium" }) {
	const name = profile?.name || "";
	return (
		<span
			aria-hidden={label ? undefined : "true"}
			aria-label={label || undefined}
			className={`profile-avatar profile-avatar-${size}`}
			role={label ? "img" : undefined}
			style={{ "--profile-color": profile?.avatarColor }}
		>
			<span>{identityInitials(name)}</span>
		</span>
	);
}
