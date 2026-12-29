"use client";

import { Badge, Image } from "@/ui";
import { Button } from "@/ui/button";
import { Dropdown } from "@/ui/dropdown";

import { useAccess } from "@/components/toolkit";
import { useApi, useApiMutation } from "@/hooks";
import { useUser } from "@/stores/user";

import { CompanyType } from "@/types/company";
import { BranchType } from "@/types/branch";

const CompanySwitch = () => {
  const { user } = useUser();
  const { can } = useAccess();
  const canSwitch = can("company.switch");

  const {
    data: companies,
    isLoading,
    isError,
  } = useApi({
    endpoint: "company.list",
    query: {
      isActive: true,
    },
  });

  const { mutate: switchCompany, isPending } = useApiMutation({
    invalidate: true,
  });

  const currentCompany = companies?.find(
    (company: CompanyType) => company.id === user?.companyId,
  );

  const handleSwitch = (company: CompanyType) => {
    if (isPending || !currentCompany || company.id === currentCompany.id) {
      return;
    }

    switchCompany({
      endpoint: "company.switch",
      params: {
        id: String(company.id),
      },
    });
  };

  if (isLoading) {
    return (
      <Button
        type="button"
        variant="outline"
        className="min-w-48 justify-start"
        loading={isLoading}
        disabled={isLoading}
      />
    );
  }

  if (isError || !companies?.length || !currentCompany) {
    return (
      <Button
        type="button"
        variant="outline"
        className="min-w-48 justify-start"
        disabled
      >
        No company
      </Button>
    );
  }

  return (
    <Dropdown
      items={companies.map((company: CompanyType) => ({
        label: company.name,
        disabled: isPending || !canSwitch || company.id === currentCompany.id,
        onClick: () => handleSwitch(company),
      }))}
    >
      <Button
        type="button"
        label={currentCompany.name}
        variant="outline"
        icon="company"
        className="w-fit justify-between"
        loading={isPending}
        size="xs"
        disabled={isPending}
      />
    </Dropdown>
  );
};

const BranchSwitch = () => {
  const { user } = useUser();
  const { can } = useAccess();
  const canSwitch = can("branch.switch");

  const {
    data: branches,
    isLoading,
    isError,
  } = useApi({
    endpoint: "branch.list",
    query: {
      companyId: user?.companyId,
      isActive: true,
    },
    enabled: Boolean(user?.companyId),
  });

  const { mutate: switchBranch, isPending } = useApiMutation({
    invalidate: true,
  });

  const currentBranch = branches?.find(
    (branch: BranchType) => branch.isCurrent,
  );

  const handleSwitch = (branch: BranchType) => {
    if (isPending || !currentBranch || branch.id === currentBranch.id) {
      return;
    }

    switchBranch({
      endpoint: "branch.switch",
      params: {
        id: String(branch.id),
      },
    });
  };

  if (isLoading) {
    return (
      <Button
        type="button"
        variant="outline"
        className="min-w-36 justify-start"
        loading
        disabled
      />
    );
  }

  if (isError || !branches?.length || !currentBranch) {
    return (
      <Button
        type="button"
        variant="outline"
        className="min-w-36 justify-start"
        disabled
      >
        No branch
      </Button>
    );
  }

  const button = (
    <Button
      type="button"
      label={currentBranch.name}
      variant="outline"
      icon="branch"
      className="w-fit justify-between"
      loading={isPending}
      size="xs"
      disabled={isPending}
    />
  );

  if (branches.length === 1) {
    return button;
  }

  return (
    <Dropdown
      items={branches.map((branch: BranchType) => ({
        label: branch.name,
        disabled: isPending || !canSwitch || branch.id === currentBranch.id,
        onClick: () => handleSwitch(branch),
      }))}
    >
      {button}
    </Dropdown>
  );
};

export { CompanySwitch, BranchSwitch };
