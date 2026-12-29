"use client";

import { useRef } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { IconButton } from "../../button";
import { Icon } from "../../icon";
import { Image } from "../../image";
import { Input } from "../../input";
import { ImageItemProps } from "./type";

const ImageItem = ({
	id,
	src,
	label,
	publicId,

	multiple = false,

	onUpload,
	onRemove,
	onLabelChange,
}: ImageItemProps) => {
	const inputRef = useRef<HTMLInputElement>(null);

	/* ---------- DND ---------- */

	const { setNodeRef, attributes, listeners, transform, transition } =
		useSortable({ id });

	const style = {
		transform: CSS.Transform.toString(transform),
		transition,
	};

	/* ---------- upload ---------- */

	const chooseFile = () => {
		inputRef.current?.click();
	};

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const files = e.target.files;

		if (!files || files.length === 0) return;

		onUpload?.(Array.from(files));

		// reset input so same file can be selected again
		e.target.value = "";
	};

	/* ---------- remove ---------- */

	const handleRemove = () => {
		onRemove?.(publicId);
	};

	return (
		<div
			ref={setNodeRef}
			style={style}
			{...attributes}
			className="border rounded p-2 bg-neutral-900 space-y-2"
		>
			{/* drag handle */}

			<div {...listeners} className="cursor-grab text-neutral-400">
				<Icon icon="drag" />
			</div>

			{/* label */}

			<Input
				value={label || ""}
				placeholder="Label"
				onChange={(e) => onLabelChange?.(e.target.value)}
			/>

			{/* preview */}

			<div className="relative group h-24 rounded overflow-hidden bg-neutral-800">
				<Image src={src ?? ""} classes="w-full h-full object-cover" />

				{/* overlay */}

				<div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition">
					<IconButton icon="camera" onClick={chooseFile} />

					<IconButton icon="trash" onClick={handleRemove} />
				</div>
			</div>

			{/* file input */}

			<input
				ref={inputRef}
				type="file"
				accept="image/*"
				multiple={multiple}
				hidden
				onChange={handleChange}
			/>
		</div>
	);
};

export default ImageItem;
