import readline from 'readline';
import { connectDB, disconnectDB } from '../config/database.js';
import { Admin } from '../models/Admin.js';

/**
 * Securely set the admin password.
 * Usage: node src/seeds/setAdminPassword.js
 *
 * This script prompts for a new password (hidden input) and updates the admin account.
 * The password is hashed with bcrypt before storage.
 */

const prompt = (question, hidden = false) => {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    if (hidden) {
      // Hide password input
      const stdin = process.stdin;
      const stdout = process.stdout;
      stdin.setRawMode(true);
      stdin.resume();
      stdin.setEncoding('utf8');

      let password = '';
      const onData = (char) => {
        char = char + '';
        switch (char) {
          case '\n':
          case '\r':
          case '\u0004':
            stdin.setRawMode(false);
            stdin.pause();
            stdout.write('\n');
            rl.close();
            resolve(password);
            break;
          case '\u0003': // Ctrl+C
            process.exit();
            break;
          case '\u007f': // Backspace
            if (password.length > 0) {
              password = password.slice(0, -1);
              stdout.write('\b \b');
            }
            break;
          default:
            password += char;
            stdout.write('*');
        }
      };
      stdin.on('data', onData);
    } else {
      rl.question(question, (answer) => {
        rl.close();
        resolve(answer);
      });
    }
  });
};

const setAdminPassword = async () => {
  try {
    await connectDB();

    const email = process.env.ADMIN_EMAIL || 'admin@pizzapoint.com';
    const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+passwordHash');

    if (!admin) {
      console.error(`Admin account not found: ${email}`);
      console.log('Run initAdmin.js first to create an admin account.');
      await disconnectDB();
      process.exit(1);
    }

    console.log(`\nSetting password for admin: ${admin.name} (${admin.email})\n`);

    const password = await prompt('Enter new password (min 8 characters): ', true);
    const confirmPassword = await prompt('Confirm new password: ', true);

    if (password !== confirmPassword) {
      console.error('\nPasswords do not match.');
      await disconnectDB();
      process.exit(1);
    }

    if (password.length < 8) {
      console.error('\nPassword must be at least 8 characters.');
      await disconnectDB();
      process.exit(1);
    }

    // Update password (will be hashed by pre-save hook)
    admin.passwordHash = password;
    await admin.save();

    console.log('\n✅ Password updated successfully!');
    console.log(`   Email: ${admin.email}`);
    console.log(`   Role: ${admin.role}`);
    console.log('\nYou can now login at: http://localhost:5173/admin/login\n');

    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('Failed to set password:', error.message);
    await disconnectDB();
    process.exit(1);
  }
};

setAdminPassword();
