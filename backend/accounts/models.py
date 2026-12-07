from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class Role(models.TextChoices):
        CEO = 'CEO', 'CEO'
        MANAGER = 'MANAGER', 'Manager'
        ASSISTANT_MANAGER = 'ASSISTANT_MANAGER', 'Assistant Manager'
        HEAD = 'HEAD', 'Department Head'
        STAFF = 'STAFF', 'Staff'
        CUSTOMER = 'CUSTOMER', 'Customer'

    role = models.CharField(max_length=25, choices=Role.choices, default=Role.CUSTOMER)
    department = models.CharField(max_length=80, blank=True, default='')
    phone = models.CharField(max_length=20, blank=True, default='')
    address = models.TextField(blank=True, default='')
    city = models.CharField(max_length=80, blank=True, default='')
    state = models.CharField(max_length=80, blank=True, default='')
    pincode = models.CharField(max_length=12, blank=True, default='')
    salary_inr = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    is_active_employee = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.username} ({self.role})"
