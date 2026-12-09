import { fieldArray, useForm } from "@lucarix/forms";
import type { FormField } from "@lucarix/forms";
import { bindTextField, bindToggleField } from "@lucarix/forms/native";
import {
  Alert,
  AppBar,
  Button,
  Card,
  Container,
  Heading,
  Input,
  KeyboardAwareContainer,
  Label,
  SafeArea,
  Stack,
  Switch,
  Text,
  useTheme,
} from "@lucarix/native";
import { useEffect, useRef } from "react";
import { BackHandler, Keyboard, StatusBar, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  initialDelivery,
  isEmail,
  saveDelivery,
  savedRecipientCount,
  validateDelivery,
} from "../form-example";

const styles = StyleSheet.create({ screen: { flex: 1 } });

function EmailField({
  field,
  label,
}: {
  field: FormField<string>;
  label: string;
}) {
  const { theme } = useTheme();
  return (
    <Stack gap="xs">
      <Label>{label}</Label>
      <Input
        {...bindTextField(field, { label })}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        invalid={Boolean(field.error)}
      />
      {field.error && (
        <Text
          size="sm"
          accessibilityLiveRegion="polite"
          style={{ color: theme.colors.danger }}
        >
          {field.error}
        </Text>
      )}
    </Stack>
  );
}

export function FormsPlayground({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const { theme, colorScheme } = useTheme();
  const form = useForm({
    initialValues: initialDelivery,
    validate: validateDelivery,
  });
  const recipients = form.field("recipients");
  const list = fieldArray(recipients, (recipient) => recipient.id);
  const firstInvalidRecipient = list.rows.findIndex(
    ({ value }) => !isEmail(value.email),
  );
  const counter = useRef(0);

  useEffect(() => {
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      onBack();
      return true;
    });
    return () => back.remove();
  }, [onBack]);

  return (
    <SafeArea
      insets={insets}
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
    >
      <StatusBar
        barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
      />
      <AppBar
        title="Forms playground"
        leading={
          <Button variant="ghost" onPress={onBack}>
            Back
          </Button>
        }
      />
      <KeyboardAwareContainer
        keyboardDismissMode="none"
        contentContainerStyle={{ paddingVertical: theme.spacing.md }}
      >
        <Container size="sm">
          <Card>
            <Stack gap="md">
              <EmailField field={form.field("email")} label="Delivery email" />
              <EmailField
                field={form.field("confirmation")}
                label="Confirm email"
              />
              <Stack direction="row" align="center" gap="sm">
                <Switch
                  {...bindToggleField(form.field("weekly"), {
                    label: "Send a weekly summary",
                  })}
                />
                <Label>Send a weekly summary</Label>
              </Stack>
              <Stack gap="sm">
                <Heading size="sm">Additional recipients</Heading>
                {list.rows.map(({ key, value }, index) => {
                  const label = `Recipient ${index + 1} email`;
                  const invalid =
                    Boolean(recipients.error) && !isEmail(value.email);
                  return (
                    <Stack key={key} gap="xs">
                      <Label>{label}</Label>
                      <Input
                        accessibilityLabel={label}
                        value={value.email}
                        keyboardType="email-address"
                        {...(index === firstInvalidRecipient
                          ? { ref: recipients.setFocusTarget }
                          : {})}
                        autoCapitalize="none"
                        autoCorrect={false}
                        invalid={invalid}
                        onChangeText={(email) =>
                          list.replace(index, { ...value, email })
                        }
                        onBlur={recipients.blur}
                        {...(invalid && recipients.error
                          ? { accessibilityHint: recipients.error }
                          : {})}
                      />
                      <Button
                        variant="outline"
                        onPress={() => list.remove(index)}
                      >
                        Remove recipient {index + 1}
                      </Button>
                    </Stack>
                  );
                })}
                {recipients.error && (
                  <Text
                    size="sm"
                    accessibilityLiveRegion="polite"
                    style={{ color: theme.colors.danger }}
                  >
                    {recipients.error}
                  </Text>
                )}
                <Button
                  variant="outline"
                  onPress={() => {
                    counter.current += 1;
                    list.append({ id: String(counter.current), email: "" });
                  }}
                >
                  Add recipient
                </Button>
              </Stack>
              {form.errors.form && (
                <Alert tone="danger" heading="Unable to save">
                  {form.errors.form}
                </Alert>
              )}
              <Stack direction="row" gap="sm" wrap>
                <Button
                  loading={form.isSubmitting}
                  onPress={() => {
                    void form.submit(saveDelivery).then((result) => {
                      if (result === "success") Keyboard.dismiss();
                    });
                  }}
                >
                  Save report form
                </Button>
                <Button variant="outline" onPress={() => form.reset()}>
                  Reset form
                </Button>
              </Stack>
              <Text size="sm" accessibilityLiveRegion="polite">
                {form.status === "success"
                  ? savedRecipientCount(form.values.recipients.length)
                  : form.status === "invalid"
                    ? "Review the highlighted fields."
                    : form.isDirty
                      ? "Unsaved changes"
                      : "No changes yet"}
              </Text>
            </Stack>
          </Card>
        </Container>
      </KeyboardAwareContainer>
    </SafeArea>
  );
}
