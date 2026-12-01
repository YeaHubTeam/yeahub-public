'use client';

import { useState } from 'react';

import Image from 'next/image';

import ErrorStub from '@/shared/assets/icons/errorStub.svg';

import styles from './ImageWithWrapper.module.css';

interface ImageWithErrorHandlingProps {
	src: string;
	alt: string;
}

export const ImageWithErrorHandling = ({ src, alt }: ImageWithErrorHandlingProps) => {
	const [isError, setIsError] = useState(false);

	if (isError) {
		return <ErrorStub className={styles.svg} data-testid="ImageWithWrapper_Error" />;
	}

	return (
		<Image
			width={100}
			height={100}
			className={styles.image}
			src={src}
			alt={alt}
			loading="lazy"
			onError={() => setIsError(true)}
		/>
	);
};
