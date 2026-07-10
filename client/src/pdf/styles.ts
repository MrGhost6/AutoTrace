import { StyleSheet } from '@react-pdf/renderer';

export const PDF_SCALE = 0.85;
const px = (v: number) => Math.round(v * PDF_SCALE);

export const PAGE_MARGIN = px(50);
export const CONTENT_WIDTH = 595.28 - PAGE_MARGIN * 2;

export const colors = {
  black: '#1E1E1E',
  dark: '#333333',
  grey: '#666666',
  midGrey: '#999999',
  lightGrey: '#CCCCCC',
  faintGrey: '#F5F5F5',
  white: '#FFFFFF',
  accent: '#1A1A1A',
  border: '#DDDDDD',
  headerDark: '#2A2A2A',
  headerBlue: '#2563EB',
};

export const sharedStyles = StyleSheet.create({
  page: {
    padding: PAGE_MARGIN,
    paddingTop: px(50),
    paddingBottom: px(70),
    fontFamily: 'Helvetica',
    color: colors.black,
    fontSize: px(9),
  },
  content: {
    flex: 1,
  },
  footer: {
    position: 'absolute',
    bottom: px(22),
    left: PAGE_MARGIN,
    right: PAGE_MARGIN,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 0.5,
    borderTopColor: colors.lightGrey,
    paddingTop: px(8),
  },
  footerText: {
    fontSize: px(7),
    color: colors.midGrey,
  },
  divider: {
    borderBottomWidth: 0.5,
    borderBottomColor: colors.lightGrey,
    marginVertical: px(16),
  },
  brandTitle: {
    fontSize: px(22),
    fontWeight: 800,
    textAlign: 'center',
    letterSpacing: 5,
    textTransform: 'uppercase',
    marginBottom: px(8),
  },
  brandLine: {
    width: '60%',
    borderBottomWidth: 0.5,
    borderBottomColor: colors.midGrey,
    marginBottom: px(4),
  },
  brandAvailability: {
    fontSize: px(10),
    fontWeight: 700,
    color: colors.grey,
    textAlign: 'center',
    letterSpacing: 1,
  },
});
