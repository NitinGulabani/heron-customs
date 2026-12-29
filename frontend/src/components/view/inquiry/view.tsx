"use client";

import { Avatar, Detail, Section } from "@/ui";

import { DateTime } from "@/components/toolkit";

import { InquiryDetailProps } from "./type";

const InquiryDetail = ({ data }: InquiryDetailProps) => {
  return (
    <div className="flex flex-col gap-5">
      {/* Inquiry */}
      <div className="rounded-lg border border-border bg-background">
        <div className="p-6">
          {/* Inquiry Header */}
          <div className="flex items-center justify-between gap-5">
            <div className="flex min-w-0 items-center gap-5">
              <Avatar name={data.name} size="xl" />

              <div className="min-w-0">
                <h2 className="truncate text-xl font-semibold">
                  {data.name || "-"}
                </h2>

                {data.email && (
                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    {data.email}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Inquiry Details */}
          <div className="mt-6 grid grid-cols-1 gap-5 border-t border-border pt-6 sm:grid-cols-2">
            <Detail label="Subject" value={data.subject || "-"} />

            <Detail
              label="Submitted At"
              value={<DateTime value={data.createdAt} />}
            />
          </div>
        </div>
      </div>

      {/* Message */}
      <Section title="Message">
        <p className="whitespace-pre-wrap text-sm text-foreground">
          {data.message || "-"}
        </p>
      </Section>
    </div>
  );
};

export default InquiryDetail;
