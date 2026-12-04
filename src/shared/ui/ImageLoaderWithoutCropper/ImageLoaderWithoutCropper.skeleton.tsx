import { FileLoaderSkeleton } from '../FileLoader';
import { Flex } from '../Flex';
import { ImageWithWrapperSkeleton } from '../ImageWithWrapper';
import styles from './ImageLoaderWithoutCropper.module.css';

export const ImageLoaderWithoutCropperSkeleton = () => {
	return (
		<Flex gap="32" maxWidth={true}>
			<ImageWithWrapperSkeleton />
			<FileLoaderSkeleton isDragDropEnabled={true} className={styles['file-loader-skeleton']} />
		</Flex>
	);
};
