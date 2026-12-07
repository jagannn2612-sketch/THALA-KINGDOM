from django.contrib.auth import authenticate, get_user_model
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .permissions import IsCEO, IsManagerOrAbove, IsStaffOrAbove
from .serializers import EmployeeSerializer, RegisterSerializer, UserSerializer

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = (permissions.AllowAny,)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                'user': UserSerializer(user).data,
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        username = request.data.get('username', '').strip()
        password = request.data.get('password', '')
        user = authenticate(request, username=username, password=password)
        if not user:
            return Response(
                {'detail': 'Invalid username or password.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        if not user.is_active:
            return Response(
                {'detail': 'Account is disabled.'},
                status=status.HTTP_403_FORBIDDEN,
            )
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                'user': UserSerializer(user).data,
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }
        )


class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_object(self):
        return self.request.user


class EmployeeListCreateView(generics.ListCreateAPIView):
    serializer_class = EmployeeSerializer
    permission_classes = (IsStaffOrAbove,)

    def get_queryset(self):
        return User.objects.exclude(role=User.Role.CUSTOMER).order_by('role', 'first_name')

    def perform_create(self, serializer):
        if self.request.user.role not in (User.Role.CEO, User.Role.MANAGER):
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('Only CEO or Manager can add employees.')
        serializer.save()


class EmployeeDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = EmployeeSerializer
    permission_classes = (IsManagerOrAbove,)

    def get_queryset(self):
        return User.objects.exclude(role=User.Role.CUSTOMER)

    def perform_destroy(self, instance):
        if self.request.user.role != User.Role.CEO:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('Only CEO can remove employees.')
        instance.delete()


class CustomerListView(generics.ListAPIView):
    serializer_class = UserSerializer
    permission_classes = (IsManagerOrAbove,)

    def get_queryset(self):
        return User.objects.filter(role=User.Role.CUSTOMER).order_by('-created_at')
