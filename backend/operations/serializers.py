from rest_framework import serializers
from .models import DepartmentReport, Notification, Task


class TaskSerializer(serializers.ModelSerializer):
    assigned_by_name = serializers.CharField(source='assigned_by.username', read_only=True)
    assigned_to_name = serializers.CharField(source='assigned_to.username', read_only=True)

    class Meta:
        model = Task
        fields = (
            'id', 'title', 'description', 'department',
            'assigned_by', 'assigned_by_name',
            'assigned_to', 'assigned_to_name',
            'status', 'priority', 'due_date', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'assigned_by', 'created_at', 'updated_at')


class DepartmentReportSerializer(serializers.ModelSerializer):
    submitted_by_name = serializers.CharField(source='submitted_by.username', read_only=True)

    class Meta:
        model = DepartmentReport
        fields = ('id', 'department', 'submitted_by', 'submitted_by_name', 'title', 'summary', 'metrics', 'created_at')
        read_only_fields = ('id', 'submitted_by', 'created_at')


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ('id', 'title', 'message', 'is_read', 'created_at')
        read_only_fields = ('id', 'created_at')
