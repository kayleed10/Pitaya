CREATE OR REPLACE FUNCTION public.handle_consented_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.raw_user_meta_data ? 'privacy_accepted_at' AND NEW.raw_user_meta_data->>'privacy_accepted_at' IS NOT NULL THEN
    INSERT INTO public.profiles (user_id, preferred_name, age_range, language, privacy_accepted_at)
    VALUES (
      NEW.id,
      COALESCE(NULLIF(NEW.raw_user_meta_data->>'preferred_name', ''), SPLIT_PART(COALESCE(NEW.email, 'Pessoa'), '@', 1), 'Pessoa'),
      NULLIF(NEW.raw_user_meta_data->>'age_range', ''),
      COALESCE(NULLIF(NEW.raw_user_meta_data->>'language', ''), 'pt-BR'),
      (NEW.raw_user_meta_data->>'privacy_accepted_at')::timestamptz
    )
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.handle_consented_signup() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER on_consented_signup
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_consented_signup();