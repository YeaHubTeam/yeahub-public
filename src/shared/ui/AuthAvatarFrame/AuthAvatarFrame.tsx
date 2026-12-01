import Image from 'next/image';

import { AvatarWithoutPhoto } from '@/shared/ui/AvatarWithoutPhoto';

import styles from './AuthAvatarFrame.module.css';

interface AvatarProps {
	link: string | null;
}

export const AuthAvatarFrame = ({ link }: AvatarProps) => {
	if (!link)
		return (
			<div data-testid="AuthAvatarFrame_Border" className={styles.border}>
				<AvatarWithoutPhoto />
			</div>
		);
	return (
		<div data-testid="AuthAvatarFrame_Wrapper" className={styles.wrapper}>
			<Image
				unoptimized
				width={40}
				height={40}
				src={link}
				className={styles.avatar}
				alt="User Avatar"
			/>
		</div>
	);
};
