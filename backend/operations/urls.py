from django.urls import path
from .views import (
    NotificationListView,
    NotificationMarkReadView,
    ReportListCreateView,
    TaskDetailView,
    TaskListCreateView,
)

urlpatterns = [
    path('tasks/', TaskListCreateView.as_view(), name='task-list-create'),
    path('tasks/<int:pk>/', TaskDetailView.as_view(), name='task-detail'),
    path('reports/', ReportListCreateView.as_view(), name='report-list-create'),
    path('notifications/', NotificationListView.as_view(), name='notification-list'),
    path('notifications/<int:pk>/read/', NotificationMarkReadView.as_view(), name='notification-read'),
]
