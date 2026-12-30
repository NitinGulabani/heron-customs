import { Loader, PageLayout } from "@/ui";

import { SettingForm } from "@/components/form";
import { useAccess } from "@/components/toolkit";
import { Error } from "@/components/error";

import { useApi } from "@/hooks";

const breadCrumb = [{ label: "Home", href: "user" }, { label: "Settings" }];

const SettingsPage = () => {
  const { can } = useAccess();
  const {
    data: settings,
    isLoading,
    status,
  } = useApi({ endpoint: "setting.detail", enabled: can("setting.view") });

  if (!can("setting.view")) {
    return <Error status={403} />;
  }

  if (isLoading) {
    return <Loader />;
  }

  if (!settings) {
    return <Error status={status} />;
  }

  return (
    <PageLayout>
      <PageLayout.Header
        title="Settings"
        description={settings.name}
        breadcrumb={breadCrumb}
      />

      <PageLayout.Content>
        <SettingForm data={settings} />
      </PageLayout.Content>
    </PageLayout>
  );
};

export default SettingsPage;
