@echo off
setlocal enabledelayedexpansion

echo ==========================================
echo FLIPKART CLONE - PROJECT SETUP
echo ==========================================
echo.

REM Navigate to project directory
cd /d "C:\Users\rudre\OneDrive\Documents\Spring boot\projects\flipkart-clone"

echo [1/3] Creating directory structure...

REM Create directories if they don't exist
if not exist "src\main\java\com\flipkart\config" mkdir "src\main\java\com\flipkart\config"
if not exist "src\main\java\com\flipkart\controller" mkdir "src\main\java\com\flipkart\controller"
if not exist "src\main\java\com\flipkart\dto\request" mkdir "src\main\java\com\flipkart\dto\request"
if not exist "src\main\java\com\flipkart\dto\response" mkdir "src\main\java\com\flipkart\dto\response"
if not exist "src\main\java\com\flipkart\exception" mkdir "src\main\java\com\flipkart\exception"
if not exist "src\main\java\com\flipkart\model" mkdir "src\main\java\com\flipkart\model"
if not exist "src\main\java\com\flipkart\repository" mkdir "src\main\java\com\flipkart\repository"
if not exist "src\main\java\com\flipkart\security" mkdir "src\main\java\com\flipkart\security"
if not exist "src\main\java\com\flipkart\service" mkdir "src\main\java\com\flipkart\service"
if not exist "src\main\java\com\flipkart\util" mkdir "src\main\java\com\flipkart\util"
if not exist "src\main\resources\templates\email" mkdir "src\main\resources\templates\email"
if not exist "src\main\resources\templates\error" mkdir "src\main\resources\templates\error"
if not exist "src\main\resources\static\images" mkdir "src\main\resources\static\images"
if not exist "src\main\resources\static\uploads" mkdir "src\main\resources\static\uploads"
if not exist "src\test\java\com\flipkart\controller" mkdir "src\test\java\com\flipkart\controller"
if not exist "src\test\java\com\flipkart\service" mkdir "src\test\java\com\flipkart\service"
if not exist "src\test\java\com\flipkart\repository" mkdir "src\test\java\com\flipkart\repository"
if not exist "src\test\java\com\flipkart\config" mkdir "src\test\java\com\flipkart\config"

echo [2/3] Creating Java files...

REM Main Application
type nul > "src\main\java\com\flipkart\FlipkartCloneApplication.java"

REM Config files
type nul > "src\main\java\com\flipkart\config\SecurityConfig.java"
type nul > "src\main\java\com\flipkart\config\JwtConfig.java"
type nul > "src\main\java\com\flipkart\config\CorsConfig.java"
type nul > "src\main\java\com\flipkart\config\SwaggerConfig.java"
type nul > "src\main\java\com\flipkart\config\CacheConfig.java"
type nul > "src\main\java\com\flipkart\config\WebConfig.java"
type nul > "src\main\java\com\flipkart\config\AppConfig.java"

REM Controller files
type nul > "src\main\java\com\flipkart\controller\AuthController.java"
type nul > "src\main\java\com\flipkart\controller\UserController.java"
type nul > "src\main\java\com\flipkart\controller\ProductController.java"
type nul > "src\main\java\com\flipkart\controller\CategoryController.java"
type nul > "src\main\java\com\flipkart\controller\CartController.java"
type nul > "src\main\java\com\flipkart\controller\OrderController.java"
type nul > "src\main\java\com\flipkart\controller\ReviewController.java"
type nul > "src\main\java\com\flipkart\controller\WishlistController.java"
type nul > "src\main\java\com\flipkart\controller\PaymentController.java"
type nul > "src\main\java\com\flipkart\controller\AdminController.java"
type nul > "src\main\java\com\flipkart\controller\HomeController.java"

REM DTO Request files
type nul > "src\main\java\com\flipkart\dto\request\LoginRequest.java"
type nul > "src\main\java\com\flipkart\dto\request\RegisterRequest.java"
type nul > "src\main\java\com\flipkart\dto\request\ProductRequest.java"
type nul > "src\main\java\com\flipkart\dto\request\CartItemRequest.java"
type nul > "src\main\java\com\flipkart\dto\request\OrderRequest.java"
type nul > "src\main\java\com\flipkart\dto\request\AddressRequest.java"
type nul > "src\main\java\com\flipkart\dto\request\ReviewRequest.java"
type nul > "src\main\java\com\flipkart\dto\request\UpdateProfileRequest.java"
type nul > "src\main\java\com\flipkart\dto\request\ChangePasswordRequest.java"
type nul > "src\main\java\com\flipkart\dto\request\PaymentRequest.java"

REM DTO Response files
type nul > "src\main\java\com\flipkart\dto\response\AuthResponse.java"
type nul > "src\main\java\com\flipkart\dto\response\UserResponse.java"
type nul > "src\main\java\com\flipkart\dto\response\ProductResponse.java"
type nul > "src\main\java\com\flipkart\dto\response\CartResponse.java"
type nul > "src\main\java\com\flipkart\dto\response\OrderResponse.java"
type nul > "src\main\java\com\flipkart\dto\response\PaymentResponse.java"
type nul > "src\main\java\com\flipkart\dto\response\ApiResponse.java"
type nul > "src\main\java\com\flipkart\dto\response\JwtResponse.java"
type nul > "src\main\java\com\flipkart\dto\response\PagedResponse.java"

REM Exception files
type nul > "src\main\java\com\flipkart\exception\GlobalExceptionHandler.java"
type nul > "src\main\java\com\flipkart\exception\ResourceNotFoundException.java"
type nul > "src\main\java\com\flipkart\exception\BadRequestException.java"
type nul > "src\main\java\com\flipkart\exception\UnauthorizedException.java"
type nul > "src\main\java\com\flipkart\exception\ForbiddenException.java"
type nul > "src\main\java\com\flipkart\exception\InsufficientStockException.java"
type nul > "src\main\java\com\flipkart\exception\PaymentFailedException.java"
type nul > "src\main\java\com\flipkart\exception\DuplicateResourceException.java"
type nul > "src\main\java\com\flipkart\exception\InvalidTokenException.java"

REM Model files
type nul > "src\main\java\com\flipkart\model\User.java"
type nul > "src\main\java\com\flipkart\model\Role.java"
type nul > "src\main\java\com\flipkart\model\Product.java"
type nul > "src\main\java\com\flipkart\model\Category.java"
type nul > "src\main\java\com\flipkart\model\Cart.java"
type nul > "src\main\java\com\flipkart\model\CartItem.java"
type nul > "src\main\java\com\flipkart\model\Order.java"
type nul > "src\main\java\com\flipkart\model\OrderItem.java"
type nul > "src\main\java\com\flipkart\model\OrderStatus.java"
type nul > "src\main\java\com\flipkart\model\Payment.java"
type nul > "src\main\java\com\flipkart\model\PaymentMethod.java"
type nul > "src\main\java\com\flipkart\model\PaymentStatus.java"
type nul > "src\main\java\com\flipkart\model\Address.java"
type nul > "src\main\java\com\flipkart\model\Review.java"
type nul > "src\main\java\com\flipkart\model\Wishlist.java"
type nul > "src\main\java\com\flipkart\model\WishlistItem.java"
type nul > "src\main\java\com\flipkart\model\Coupon.java"
type nul > "src\main\java\com\flipkart\model\CouponType.java"
type nul > "src\main\java\com\flipkart\model\UserCoupon.java"
type nul > "src\main\java\com\flipkart\model\AuditModel.java"

REM Repository files
type nul > "src\main\java\com\flipkart\repository\UserRepository.java"
type nul > "src\main\java\com\flipkart\repository\RoleRepository.java"
type nul > "src\main\java\com\flipkart\repository\ProductRepository.java"
type nul > "src\main\java\com\flipkart\repository\CategoryRepository.java"
type nul > "src\main\java\com\flipkart\repository\CartRepository.java"
type nul > "src\main\java\com\flipkart\repository\CartItemRepository.java"
type nul > "src\main\java\com\flipkart\repository\OrderRepository.java"
type nul > "src\main\java\com\flipkart\repository\OrderItemRepository.java"
type nul > "src\main\java\com\flipkart\repository\AddressRepository.java"
type nul > "src\main\java\com\flipkart\repository\ReviewRepository.java"
type nul > "src\main\java\com\flipkart\repository\PaymentRepository.java"
type nul > "src\main\java\com\flipkart\repository\WishlistRepository.java"
type nul > "src\main\java\com\flipkart\repository\WishlistItemRepository.java"
type nul > "src\main\java\com\flipkart\repository\CouponRepository.java"
type nul > "src\main\java\com\flipkart\repository\UserCouponRepository.java"

REM Security files
type nul > "src\main\java\com\flipkart\security\JwtAuthenticationFilter.java"
type nul > "src\main\java\com\flipkart\security\JwtTokenProvider.java"
type nul > "src\main\java\com\flipkart\security\CustomUserDetailsService.java"
type nul > "src\main\java\com\flipkart\security\UserPrincipal.java"

REM Service files
type nul > "src\main\java\com\flipkart\service\AuthService.java"
type nul > "src\main\java\com\flipkart\service\UserService.java"
type nul > "src\main\java\com\flipkart\service\ProductService.java"
type nul > "src\main\java\com\flipkart\service\CategoryService.java"
type nul > "src\main\java\com\flipkart\service\CartService.java"
type nul > "src\main\java\com\flipkart\service\OrderService.java"
type nul > "src\main\java\com\flipkart\service\PaymentService.java"
type nul > "src\main\java\com\flipkart\service\ReviewService.java"
type nul > "src\main\java\com\flipkart\service\WishlistService.java"
type nul > "src\main\java\com\flipkart\service\CouponService.java"
type nul > "src\main\java\com\flipkart\service\EmailService.java"
type nul > "src\main\java\com\flipkart\service\FileStorageService.java"
type nul > "src\main\java\com\flipkart\service\DashboardService.java"

REM Utility files
type nul > "src\main\java\com\flipkart\util\AppConstants.java"
type nul > "src\main\java\com\flipkart\util\OrderNumberGenerator.java"
type nul > "src\main\java\com\flipkart\util\ValidationUtils.java"

REM Resource files
type nul > "src\main\resources\application.properties"
type nul > "src\main\resources\application-dev.properties"
type nul > "src\main\resources\application-prod.properties"
type nul > "src\main\resources\application-test.properties"
type nul > "src\main\resources\data.sql"
type nul > "src\main\resources\schema.sql"
type nul > "src\main\resources\messages.properties"
type nul > "src\main\resources\templates\email\order-confirmation.html"
type nul > "src\main\resources\templates\email\welcome.html"
type nul > "src\main\resources\templates\email\password-reset.html"
type nul > "src\main\resources\templates\error\404.html"
type nul > "src\main\resources\templates\error\500.html"
type nul > "src\main\resources\static\uploads\.gitkeep"

REM Test files
type nul > "src\test\java\com\flipkart\FlipkartCloneApplicationTests.java"
type nul > "src\test\java\com\flipkart\controller\AuthControllerTest.java"
type nul > "src\test\java\com\flipkart\controller\ProductControllerTest.java"
type nul > "src\test\java\com\flipkart\controller\CartControllerTest.java"
type nul > "src\test\java\com\flipkart\controller\OrderControllerTest.java"
type nul > "src\test\java\com\flipkart\service\AuthServiceTest.java"
type nul > "src\test\java\com\flipkart\service\ProductServiceTest.java"
type nul > "src\test\java\com\flipkart\service\CartServiceTest.java"
type nul > "src\test\java\com\flipkart\service\OrderServiceTest.java"
type nul > "src\test\java\com\flipkart\repository\UserRepositoryTest.java"
type nul > "src\test\java\com\flipkart\repository\ProductRepositoryTest.java"
type nul > "src\test\java\com\flipkart\repository\OrderRepositoryTest.java"
type nul > "src\test\java\com\flipkart\config\TestConfig.java"

REM Root project files
if not exist "pom.xml" type nul > "pom.xml"
if not exist "README.md" type nul > "README.md"
if not exist ".gitignore" type nul > ".gitignore"
if not exist ".env.example" type nul > ".env.example"
if not exist "Dockerfile" type nul > "Dockerfile"
if not exist "docker-compose.yml" type nul > "docker-compose.yml"

echo [3/3] Verifying structure...
echo.
echo ==========================================
echo SETUP COMPLETE!
echo ==========================================
echo.
echo Directory: C:\Users\rudre\OneDrive\Documents\Spring boot\projects\flipkart-clone
echo.
echo Files created successfully!

REM Count files
set count=0
for /r %%f in (*.java) do set /a count+=1
echo Total Java files: !count!

echo.
echo Your Flipkart Clone project is ready!
echo Open it in your IDE to start coding.
echo.
pause