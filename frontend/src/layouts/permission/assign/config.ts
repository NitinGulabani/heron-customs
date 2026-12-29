const ASSIGN_CONFIG = {
  role: {
    detailEndpoint: "role.detail",
    assignEndpoint: "permission.assignRole",
    idField: "roleId",
    title: "Role Permissions",
    emptyMessage: "Select a role to assign permissions",
  },
  jobRole: {
    detailEndpoint: "jobRole.detail",
    assignEndpoint: "permission.assignJobRole",
    idField: "jobRoleId",
    title: "Job Role Permissions",
    emptyMessage: "Select a job role to assign permissions",
  },
  user: {
    detailEndpoint: "user.detail",
    assignEndpoint: "permission.assignUser",
    idField: "userId",
    title: "User Permissions",
    emptyMessage: "Select a user to assign permissions",
  },
} as const;

export { ASSIGN_CONFIG };
