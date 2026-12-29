"use client";

import { Avatar, Icon, Section } from "@/ui";

import { DataGrid } from "@/ui/dynamic";

import { alert } from "@/ui/alert/service";

import { DataGridType } from "@/ui/enum";

import { QuotationCommentFormModal } from "@/components/form";

import { Button, DateTime, IconButton, Time } from "@/components/toolkit";

import { useApi, useApiMutation, useModal } from "@/hooks";

import { QuotationCommentType } from "@/types/quotation-comment";

import { CommentInformationProps } from "./type";

const CommentInformation = ({ quotationId }: CommentInformationProps) => {
  const { open, close, isOpen } = useModal();

  const { data, isLoading } = useApi({
    endpoint: "quotation.comments.list",
    query: {
      quotationId,
    },
    enabled: Boolean(quotationId),
  });

  const { mutate: remove, isPending: removePending } = useApiMutation();

  const comments: QuotationCommentType[] = data ?? [];

  const handleDelete = async (comment: QuotationCommentType) => {
    const confirmed = await alert.confirm({
      message: "Are you sure you want to delete this comment?",
      type: "warning",
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
    });

    if (!confirmed) {
      return;
    }

    remove({
      endpoint: "quotation.comments.remove",
      params: {
        id: String(comment.id),
      },
    });
  };

  return (
    <Section
      title="Quotation Comments"
      rightContent={<Button type="button" size="sm" icon="add" label="Add" permission="quotation.update" onClick={open} />}
    >
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading comments...</p>
      ) : !comments.length ? (
        <p className="text-sm text-muted-foreground">No comments</p>
      ) : (
        <DataGrid
          type={DataGridType.ITEM}
          data={comments}
          pagination={false}
          render={(row) => {
            const comment = row as QuotationCommentType;

            return (
            <div
              key={comment.id}
              className="flex items-start gap-4 rounded-md border border-border p-4 relative"
            >
              <Avatar name={comment.user?.name || "N/A"} size="lg" />

              <div className="min-w-0 flex-1">
                {/* User + Follow Up */}
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold">
                    {comment.user?.name || "N/A"}
                  </p>{" "}
                  |
                  {comment.followUpDate && (
                    <>
                      {/* <span className="text-border-muted">•</span> */}

                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground  rounded-md p-1.5">
                        <Icon
                          icon="calendar"
                          size={15}
                          className="text-warning"
                        />

                        <DateTime
                          value={comment.followUpDate}
                          className="font-medium text-foreground text-sm"
                        />
                      </div>
                    </>
                  )}
                </div>

                {/* Comment */}
                <p className="mt-1 whitespace-pre-wrap break-words text-sm text-foreground">
                  {comment.comment}
                </p>

                <IconButton
                  permission="quotation.update"
                  icon="trash"
                  title="Delete"
                  size="sm"
                  disabled={removePending}
                  onClick={() => handleDelete(comment)}
                  className="bg-danger/10 text-danger absolute right-3 top-3"
                />
                {/* Bottom actions/meta */}
                <div className="mt-3 flex items-center justify-end gap-2">
                  <Time
                    value={comment.createdAt}
                    className="text-xs text-muted-foreground"
                  />
                </div>
              </div>
            </div>
            );
          }}
        />
      )}

      <QuotationCommentFormModal
        open={isOpen}
        close={close}
        quotationId={quotationId}
      />
    </Section>
  );
};

export default CommentInformation;
