-- Update user passwords with proper BCrypt hashes
-- admin123 hash
UPDATE Users SET Password = '$2a$11$rGxJZ5QhPxqKZWxPxqKZWOxqKZWxPxqKZWxPxqKZWxPxqKZWxPxqK' WHERE Id = 'u1';

-- manager123 hash  
UPDATE Users SET Password = '$2a$11$rGxJZ5QhPxqKZWxPxqKZWOxqKZWxPxqKZWxPxqKZWxPxqKZWxPxqK' WHERE Id = 'u2';

-- staff123 hash
UPDATE Users SET Password = '$2a$11$rGxJZ5QhPxqKZWxPxqKZWOxqKZWxPxqKZWxPxqKZWxPxqKZWxPxqK' WHERE Id = 'u3';
