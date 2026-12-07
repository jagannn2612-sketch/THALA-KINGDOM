from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsHeadOrAbove, IsStaffOrAbove
from .models import DepartmentReport, Notification, Task
from .serializers import DepartmentReportSerializer, NotificationSerializer, TaskSerializer


class TaskListCreateView(generics.ListCreateAPIView):
    serializer_class = TaskSerializer
    permission_classes = (IsStaffOrAbove,)

    def get_queryset(self):
        user = self.request.user
        if user.role in ('CEO', 'MANAGER', 'ASSISTANT_MANAGER', 'HEAD'):
            return Task.objects.select_related('assigned_by', 'assigned_to')
        return Task.objects.filter(assigned_to=user).select_related('assigned_by', 'assigned_to')

    def perform_create(self, serializer):
        if self.request.user.role not in ('CEO', 'MANAGER', 'ASSISTANT_MANAGER', 'HEAD'):
            raise PermissionDenied('Only Head or above can assign tasks.')
        task = serializer.save(assigned_by=self.request.user)
        Notification.objects.create(
            user=task.assigned_to,
            title='New Task Assigned',
            message=f"{task.title} (Priority: {task.priority}) assigned by {self.request.user.username}.",
        )


class TaskDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TaskSerializer
    permission_classes = (IsStaffOrAbove,)
    queryset = Task.objects.all()


class ReportListCreateView(generics.ListCreateAPIView):
    serializer_class = DepartmentReportSerializer
    permission_classes = (IsHeadOrAbove,)
    queryset = DepartmentReport.objects.select_related('submitted_by')

    def perform_create(self, serializer):
        serializer.save(submitted_by=self.request.user)


class NotificationListView(generics.ListAPIView):
    serializer_class = NotificationSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)


class NotificationMarkReadView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, pk):
        Notification.objects.filter(pk=pk, user=request.user).update(is_read=True)
        return Response({'status': 'ok'}, status=status.HTTP_200_OK)
