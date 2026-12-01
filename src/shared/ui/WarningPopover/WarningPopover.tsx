'use client';

import { useState } from 'react';

import { Flex } from '@/shared/ui/Flex';
import { Icon } from '@/shared/ui/Icon';
import { Popover, PopoverTrigger } from '@/shared/ui/Popover';
import { Text } from '@/shared/ui/Text';

import styles from './WarningPopover.module.css';

interface WarningPopoverProps {
	text: string;
}

export const WarningPopover = ({ text }: WarningPopoverProps) => {
	const [hovered, setHovered] = useState(false);
	const [focused, setFocused] = useState(false);
	const [pinned, setPinned] = useState(false);
	const [dismissed, setDismissed] = useState(false);
	const isOpen = !dismissed && (hovered || focused || pinned);
	const close = () => {
		setPinned(false);
		setDismissed(true);
	};

	return (
		<Popover
			isOpen={isOpen}
			onClickOutside={close}
			placement="bottom-end"
			className={styles.popover}
			body={
				<Flex direction="row" gap="16">
					<Icon icon="warning" color="yellow-900" size={24} />
					<Flex direction="column" gap="16" style={{ width: '290px' }}>
						<Text variant="body3">{text}</Text>
					</Flex>
				</Flex>
			}
		>
			<PopoverTrigger
				className={styles.warning}
				onMouseEnter={() => {
					setHovered(true);
					setDismissed(false);
				}}
				onMouseLeave={() => setHovered(false)}
				onFocus={() => {
					setFocused(true);
					setDismissed(false);
				}}
				onBlur={() => setFocused(false)}
				onClick={() => {
					if (pinned) close();
					else {
						setPinned(true);
						setDismissed(false);
					}
				}}
				aria-label={text}
			>
				<Icon icon="warning" color="yellow-900" size={24} />
			</PopoverTrigger>
		</Popover>
	);
};
