import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { prisma } from '../server';

// Serialize user
passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await prisma.user.findUnique({ where: { id } });
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// Google Strategy (optional - if you have Google OAuth)
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: `http://localhost:${process.env.PORT || 5001}/api/auth/google/callback`
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      let user = await prisma.user.findUnique({
        where: { email: profile.emails?.[0].value }
      });
      
      if (!user) {
        user = await prisma.user.create({
          data: {
            email: profile.emails?.[0].value || '',
            name: profile.displayName,
            password: '',
            avatar: profile.photos?.[0].value,
          }
        });
      }
      
      return done(null, user);
    } catch (error) {
      return done(error as Error, undefined);
    }
  }));
}

export default passport;