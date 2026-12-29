type PaginationProps = {
	page: number;
	pageSize: number;
	total: number;

	pageSizeOptions?: number[];

	onPageChange: (page: number) => void;
	onPageSizeChange: (pageSize: number) => void;

	server?: boolean;
};

export type { PaginationProps };
