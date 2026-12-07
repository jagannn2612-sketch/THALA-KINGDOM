from rest_framework.permissions import BasePermission


class RoleHierarchyPermission(BasePermission):
    allowed_roles = ()

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role in self.allowed_roles
        )


class IsCEO(RoleHierarchyPermission):
    allowed_roles = ('CEO',)


class IsManagerOrAbove(RoleHierarchyPermission):
    allowed_roles = ('CEO', 'MANAGER')


class IsAssistantManagerOrAbove(RoleHierarchyPermission):
    allowed_roles = ('CEO', 'MANAGER', 'ASSISTANT_MANAGER')


class IsHeadOrAbove(RoleHierarchyPermission):
    allowed_roles = ('CEO', 'MANAGER', 'ASSISTANT_MANAGER', 'HEAD')


class IsStaffOrAbove(RoleHierarchyPermission):
    allowed_roles = ('CEO', 'MANAGER', 'ASSISTANT_MANAGER', 'HEAD', 'STAFF')
