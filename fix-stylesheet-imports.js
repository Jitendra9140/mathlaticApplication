const fs = require('fs');
const path = require('path');

// List of files that need StyleSheet import
const filesToFix = [
  'AddFriendScreen.js',
  'AddUserScreen.js',
  'AuthLandingScreen.js',
  'ChallengeScreen.js',
  'ChangeDifficultyScreen.js',
  'ChooseThemeIntroScreen.js',
  'EmailVerification.js',
  'EndlessLeaderboard.js',
  'ForgetPassword.js',
  'FriendRequestScreen.js',
  'GameNotifications.js',
  'GuessTheSignScreen.js',
  'Home.js',
  'LanguageConfirmationScreen.js',
  'LanguageSelectionScreen.js',
  'LastScreen.js',
  'Leaderboard.js',
  'Lobby.js',
  'Login.js',
  'MathInputScreen.js',
  'MathInputScreenSecond.js',
  'MathInputScreenThrid.js',
  'MathPuzzleScreen.js',
  'More.js',
  'MultiPlayerGame.js',
  'MultiplayerResultScreen.js',
  'NewGameScree.js',
  'NotificationPermissionScreen.js',
  'OnBoarding.js',
  'PlayGame.js',
  'ProfileScreen.js',
  'QuitScreen.js',
  'RestartScreen.js',
  'SelectOpponent.js',
  'SettingsScreen.js',
  'SignUp.js',
  'SoundScreen.js',
  'Splash.js',
  'TermsAndConditions.js',
  'ThemeSelectorScreen.js',
  'UpdateProfile.js',
  'UserProfile.js',
  'WaitingForOpponent.js',
  'WelcomeScreen.js',
  'WellDoneScreen.js'
];

let fixedCount = 0;
let skippedCount = 0;

console.log('🔧 Starting StyleSheet import fix...\n');

filesToFix.forEach(fileName => {
  const filePath = path.join('src', 'screens', fileName);
  
  if (!fs.existsSync(filePath)) {
    console.log(`⚠️  File not found: ${fileName}`);
    skippedCount++;
    return;
  }
  
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Check if StyleSheet is already imported
  if (content.match(/import.*StyleSheet.*from.*react-native/)) {
    console.log(`✅ Already has StyleSheet import: ${fileName}`);
    skippedCount++;
    return;
  }
  
  // Check if file uses StyleSheet
  if (!content.includes('StyleSheet.create')) {
    console.log(`⏭️  Doesn't use StyleSheet: ${fileName}`);
    skippedCount++;
    return;
  }
  
  // Find the react-native import statement
  const reactNativeImportMatch = content.match(/import\s+{([^}]+)}\s+from\s+['"]react-native['"]/);
  
  if (reactNativeImportMatch) {
    // Add StyleSheet to existing import
    const currentImports = reactNativeImportMatch[1];
    
    // Check if StyleSheet is already in the list (shouldn't be, but double-check)
    if (currentImports.includes('StyleSheet')) {
      console.log(`✅ StyleSheet already in imports: ${fileName}`);
      skippedCount++;
      return;
    }
    
    const newImports = currentImports.trim() + ',\n  StyleSheet';
    const newImportStatement = `import {${newImports}} from 'react-native'`;
    
    content = content.replace(reactNativeImportMatch[0], newImportStatement);
    
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ Fixed: ${fileName}`);
    fixedCount++;
  } else {
    console.log(`⚠️  No react-native import found in: ${fileName}`);
    skippedCount++;
  }
});

console.log('\n' + '='.repeat(60));
console.log('📊 Summary:');
console.log(`   ✅ Fixed: ${fixedCount} files`);
console.log(`   ⏭️  Skipped: ${skippedCount} files`);
console.log('='.repeat(60));
console.log('\n✨ Done! Please reload the app (press R, R in Metro)');
